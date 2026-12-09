const {config: winterConfig, winterOrder} = require("../winter-program/server.cjs");
const { STRIPE_API_VERSION, getProgramsByIds, hasSupabaseAdmin, sendJson, supabaseRequest } = require("./_shared");
const { fulfillPaidCheckout } = require("./stripe/webhook");

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  try {
    const sessionId = new URL(req.url, `https://${req.headers.host}`).searchParams.get("session_id");
    if (!sessionId) return sendJson(res, 400, { error: "Missing session_id." });
    if (!process.env.STRIPE_SECRET_KEY) return sendJson(res, 500, { error: "Stripe is not configured." });

    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        "Stripe-Version": STRIPE_API_VERSION,
      },
    });
    const session = await response.json();
    if (!response.ok) throw new Error(session.error?.message || "Session could not be loaded.");

    const paymentStatus = session.payment_status;
    const isWinter = session.metadata?.programId === winterConfig.productId;
    if (req.method === "POST") {
      if (!isWinter || paymentStatus !== "paid") return sendJson(res, 400, { error: "Paid winter checkout required." });
      if (!hasSupabaseAdmin()) return sendJson(res, 503, { error: "Order tracking is unavailable." });
      await fulfillPaidCheckout({ session, origin: `https://${req.headers.host}` });
    }
    let program = null;
    try {
      const programIds = String(session.metadata?.programId || "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
      if (isWinter && paymentStatus === "paid") program = winterOrder(session.metadata);
      else if (programIds.length === 1) [program] = getProgramsByIds(programIds);
    } catch (_) {
      program = null;
    }

    let deliveryStatus = "unknown";
    if (isWinter && paymentStatus === "paid" && hasSupabaseAdmin()) {
      try {
        const deliveries = await supabaseRequest(`fulfillment_deliveries?stripe_checkout_session_id=eq.${encodeURIComponent(session.id)}&select=channel,status`);
        const customer = deliveries?.find((item) => item.channel === "customer")?.status;
        deliveryStatus = customer === "delivered" ? "delivered" : customer === "failed" ? "failed" : "processing";
      } catch (error) {
        console.error("Delivery status unavailable:", error);
      }
    }

    return sendJson(res, 200, {
      id: session.id,
      paymentStatus,
      deliveryStatus,
      purchaseValue: isWinter && paymentStatus === "paid" && session.currency === "eur" && Number.isSafeInteger(session.amount_total) ? session.amount_total / 100 : null,
      programId: program?.id || session.metadata?.programId || "",
      programName: session.metadata?.programName || "",
      accessUrl: paymentStatus === "paid" ? program?.programLink || "" : "",
    });
  } catch (error) {
    return sendJson(res, 400, { error: error.message || "Session could not be loaded." });
  }
};
