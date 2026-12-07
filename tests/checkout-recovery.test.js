const test = require("node:test");
const assert = require("node:assert/strict");

test("winter checkout recovery runs only after Stripe confirms payment and reports actual email delivery", async (t) => {
  const shared = require("../api/_shared");
  const webhook = require("../api/stripe/webhook");
  const original = {
    hasSupabaseAdmin: shared.hasSupabaseAdmin,
    supabaseRequest: shared.supabaseRequest,
    fulfillPaidCheckout: webhook.fulfillPaidCheckout,
    stripeKey: process.env.STRIPE_SECRET_KEY,
    pdfUrl: process.env.WINTER_PDF_URL,
  };
  t.after(() => {
    shared.hasSupabaseAdmin = original.hasSupabaseAdmin;
    shared.supabaseRequest = original.supabaseRequest;
    webhook.fulfillPaidCheckout = original.fulfillPaidCheckout;
    if (original.stripeKey === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = original.stripeKey;
    if (original.pdfUrl === undefined) delete process.env.WINTER_PDF_URL;
    else process.env.WINTER_PDF_URL = original.pdfUrl;
    delete require.cache[require.resolve("../api/checkout-session")];
  });

  process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
  process.env.WINTER_PDF_URL = "https://becomeprofootball.com/winter-program/files/winter-program-full-pack.pdf";
  let paymentStatus = "unpaid";
  let deliveries = [];
  let fulfillmentCalls = 0;
  shared.hasSupabaseAdmin = () => true;
  shared.supabaseRequest = async () => deliveries;
  webhook.fulfillPaidCheckout = async () => {
    fulfillmentCalls += 1;
    deliveries = [{ channel: "customer", status: "delivered" }];
  };
  t.mock.method(global, "fetch", async () => ({
    ok: true,
    json: async () => ({
      id: "cs_test_winter",
      payment_status: paymentStatus,
      metadata: { programId: "winter-program-2026-27", winterPriceMinor: "50" },
    }),
  }));
  const checkoutSession = require("../api/checkout-session");
  const call = async (method) => {
    const result = {};
    const res = {
      setHeader() {},
      end(body) { result.status = this.statusCode; result.body = JSON.parse(body); },
    };
    await checkoutSession({ method, url: "/api/checkout-session?session_id=cs_test_winter", headers: { host: "becomeprofootball.com" } }, res);
    return result;
  };

  const unpaid = await call("POST");
  assert.equal(unpaid.status, 400);
  assert.equal(fulfillmentCalls, 0);

  paymentStatus = "paid";
  const before = await call("GET");
  assert.equal(before.status, 200);
  assert.equal(before.body.deliveryStatus, "processing");
  assert.equal(fulfillmentCalls, 0);

  const after = await call("POST");
  assert.equal(after.status, 200);
  assert.equal(after.body.deliveryStatus, "delivered");
  assert.equal(after.body.accessUrl, process.env.WINTER_PDF_URL);
  assert.equal(fulfillmentCalls, 1);
});
