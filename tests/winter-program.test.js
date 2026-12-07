const {test} = require("node:test");
const assert = require("node:assert/strict");
const {config, winterOrder, winterSelection} = require("../winter-program/server.cjs");
const {createStripeCheckoutSession} = require("../api/_shared");

test("winter uses a server-priced Stripe item and the approved PDF", async t => {
  const original = process.env.WINTER_PDF_URL;
  const secret = process.env.STRIPE_SECRET_KEY;
  t.after(() => {
    for (const [key,value] of Object.entries({WINTER_PDF_URL:original, STRIPE_SECRET_KEY:secret})) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  const now = Date.parse(config.launchEndsAt) - 3600000;
  assert.equal(config.priceMinor,4999);
  assert.throws(()=>winterSelection(50,now));
  delete process.env.WINTER_PDF_URL;
  assert.throws(()=>winterSelection(4999,now));
  process.env.WINTER_PDF_URL="https://becomeprofootball.com/winter-program/files/winter-program-full-pack.pdf";
  process.env.STRIPE_SECRET_KEY="test";
  const program = winterSelection(4999,now);
  let body;
  t.mock.method(global,"fetch",async (url,opts)=>{
    body=opts.body;
    return {ok:true,json:async()=>({id:"cs_fixture"})};
  });
  await createStripeCheckoutSession({programs:[program],customer:{},origin:"https://example.org"});
  assert.equal(body.get("line_items[0][price_data][unit_amount]"),"4999");
  assert.equal(body.get("line_items[0][price_data][currency]"),"eur");
  assert.equal(body.get("metadata[programId]"),config.productId);
  assert.equal(body.get("metadata[playerAge]"),"");
  assert.equal(body.get("metadata[winterPriceMinor]"),"4999");
  assert.equal(body.get("metadata[winterAgeGroup]"),null);
  assert.equal(body.get("expires_at"),String((Date.parse(config.launchEndsAt)+1000)/1000));
  assert.equal(winterOrder({winterPriceMinor:"4999"}).programLink,process.env.WINTER_PDF_URL);
  assert.equal(body.toString().includes(encodeURIComponent(process.env.WINTER_PDF_URL)),false);
  process.env.WINTER_PDF_URL="https://other.example.com/program.pdf";
  assert.throws(()=>winterOrder({winterPriceMinor:"4999"}), /delivery configuration/);
});

test("winter launch ends at Sofia midnight on January 1 and never falls back to a launch price", async () => {
  const cutoff = Date.parse("2026-12-31T22:00:00Z");
  assert.equal(config.offerAt(cutoff-1).price,4999);
  assert.equal(config.offerAt(cutoff-1).sessionWindow,true);
  assert.equal(config.offerAt(cutoff).launch,false);
  assert.equal(config.offerAt(cutoff).price,null);
  const regular = {...config, regularPriceMinor:5200};
  assert.equal(regular.offerAt(cutoff).price,5200);
});

test("a checkout opened in the final minutes still has Stripe's minimum session lifetime", t => {
  const original = process.env.WINTER_PDF_URL;
  t.after(() => { if (original === undefined) delete process.env.WINTER_PDF_URL; else process.env.WINTER_PDF_URL = original; });
  process.env.WINTER_PDF_URL="https://becomeprofootball.com/winter-program/files/winter-program-full-pack.pdf";
  const now = Date.parse("2026-12-31T21:59:00Z");
  const program = winterSelection(4999,now);
  assert.ok(program.winterExpiresAt >= Math.floor(now/1000) + 1800);
});
