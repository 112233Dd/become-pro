const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

const productPages = [
  ["technical-pack", "technical-pack"],
  ["strength-level-1", "strength-level-1"],
  ["strength-level-2", "strength-level-2"],
  ["strength-level-3", "strength-level-3"],
  ["summer-program", "summer-program"],
  ["matchday-pack", "matchday-pack"],
];

test("all product pages mount the shared detail content and required scripts", () => {
  productPages.forEach(([folder, programId]) => {
    const html = read(`programs/${folder}/index.html`);

    assert.match(html, new RegExp(`data-product-detail[^>]*data-program-id="${programId}"`));
    assert.match(html, /<script src="\.\.\/\.\.\/shop\.min\.js(?:\?v=[^"]+)?"><\/script>/);
    assert.match(html, /<link rel="stylesheet" href="\.\.\/\.\.\/styles\.min\.css"\s*\/>/);
    assert.match(html, /data-cart-count/);
  });
});

test("homepage hero shows the three approved proof statistics", () => {
  const html = read("index.html");

  assert.match(html, /styles\.home\.min\.css\?v=20260928-mobile-fix/);
  assert.match(html, /<strong>50\+<\/strong><span>футболисти<\/span>/);
  assert.match(html, /<strong>100\+<\/strong><span>проведени тренировки<\/span>/);
  assert.match(html, /<strong>4\+<\/strong><span>футболни програми<\/span>/);
  assert.doesNotMatch(html, /<strong>10[–-]24<\/strong><span>години подходяща възраст<\/span>/);
});

test("homepage presents the coach, online programs, and starting choice clearly", () => {
  const html = read("index.html");
  const hero = html.match(/<section class="hero[\s\S]*?<\/section>/)?.[0] || "";

  assert.match(hero, /href="\/programs">Към програмите<\/a>/);
  assert.match(html, /Зад Become Pro/);
  assert.match(html, /Създадено от футболист\. Изградено за футболисти\./);
  assert.match(html, /Готови онлайн програми/);
  assert.match(html, /Тренирай самостоятелно с ясна структура и цел\./);
  assert.match(html, /Избери как искаш да започнеш\./);
  assert.match(html, /Избери как да започнеш/);
  assert.match(html, /Как искаш да тренираш\?/);
  assert.match(html, /01 — Готова програма/);
  assert.match(html, /02 — Индивидуална тренировка/);
  assert.match(html, />Разгледай програмите<\/a>/);
  assert.match(html, />Запази тренировка<\/a>/);
  assert.match(html, /Следващата стъпка/);
  assert.match(html, /Готов ли си да работиш целенасочено върху играта си\?/);
  assert.match(html, /Започни с готова онлайн програма или работи индивидуално с мен\./);
  assert.match(html, /assets\/home-start-online-programs\.webp/);
  assert.match(html, /assets\/home-start-live-training\.webp/);
  assert.doesNotMatch(html, /href="\/matchday-pack"/);
  assert.doesNotMatch(html, /Разгледай Мачов пакет|Програма на фокус/);
  assert.doesNotMatch(html, /Кой вариант е най-подходящ за теб\?|Запиши се от тук/);
  assert.doesNotMatch(html, /Готов ли си да тренираш като играч, който иска повече\?|Запиши тренировка/);
  assert.doesNotMatch(html, /Лицето зад бранда|Реални продукти|Виж реалната система/);
});

test("homepage explains the training method with real field proof", () => {
  const html = read("index.html");
  const css = read("styles.css");

  assert.match(html, /class="why-training-photo"/);
  assert.match(html, /src="assets\/home-why-coach-training\.jpg"/);
  assert.match(html, /Фокус[\s\S]*Повторение[\s\S]*Корекция[\s\S]*Приложение/);
  assert.match(html, /class="why-point-number">01<\/span>[\s\S]*<h3>Фокус<\/h3>/);
  assert.match(html, /class="why-point-number">02<\/span>[\s\S]*<h3>Структура<\/h3>/);
  assert.match(html, /class="why-point-number">03<\/span>[\s\S]*<h3>Приложение<\/h3>/);
  assert.doesNotMatch(html, /Започни с малък риск\. Надгради, когато имаш реална нужда\./);
  assert.match(css, /\.why-training-photo/);
  assert.match(css, /\.why-process/);
});

test("programs hero leads directly into choosing an online program", () => {
  const html = read("programs.html");
  const hero = html.match(/<section class="programs-hero[\s\S]*?<\/section>/)?.[0] || "";

  assert.match(hero, /ОНЛАЙН ПРОГРАМИ/);
  assert.match(hero, /<h1>Онлайн програми за футболисти<\/h1>/);
  assert.match(hero, /техника, сила или подготовка за мач/);
  assert.match(hero, /Получаваш я веднага и тренираш самостоятелно по ясен план\./);
  assert.doesNotMatch(hero, /class="btn|индивидуални тренировки|реален прогрес|отключи потенциала/i);
  assert.doesNotMatch(html, /program-problems|program-flow|ТРЕНИРАЙ СЪС СИСТЕМА|ЯСНА ЦЕЛ ВЪВ ВСЯКА ТРЕНИРОВКА/);
});

test("programs page features Matchday Pack before the remaining catalog", () => {
  const html = read("programs.html");
  const shop = read("shop.js");
  const css = read("styles.css");

  assert.ok(html.indexOf("data-program-featured") < html.indexOf("data-program-storefront"));
  assert.match(html, /Избери програма според целта си/);
  assert.match(html, /programs-featured\.min\.css\?v=20260928-matchday-focus/);
  assert.match(html, /programs-grid\.min\.css\?v=20261001-two-by-two/);
  assert.match(shop, /FEATURED_PROGRAM_ID\s*=\s*"matchday-pack"/);
  assert.match(shop, /Програма на фокус/i);
  assert.match(shop, /Подготви се за мача с ясен план\./);
  assert.match(shop, /Еднократно плащане/);
  assert.match(shop, /href="\/matchday-pack"[^>]*>Разгледай Мачов пакет/);
  assert.match(shop, /activeShopPrograms[\s\S]*?\.filter\(\(program\) => program\.id !== FEATURED_PROGRAM_ID\)/);
  assert.match(css, /\.featured-program\s*{[\s\S]*?grid-template-columns:/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.featured-program\s*{[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  const gridCss = read("programs-grid.min.css");
  assert.match(gridCss, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(gridCss, /@media\(max-width:720px\).*grid-template-columns:minmax\(0,1fr\)/);
});

test("programs contents section lists concrete purchased deliverables", () => {
  const html = read("programs.html");
  const css = read("styles.css");
  const section = html.match(/<section class="program-inside[\s\S]*?<\/section>/)?.[0] || "";

  assert.match(html, /programs-content\.min\.css\?v=20260928-matchday-focus/);
  assert.match(section, /Какво получаваш/i);
  assert.match(section, /Всичко необходимо, за да започнеш да тренираш\./);
  assert.match(section, /тренировъчен план, видео демонстрации и ясни инструкции/);
  assert.match(section, /Готова програма/i);
  assert.match(section, /Видео демонстрации/i);
  assert.match(section, /Ясни инструкции/i);
  assert.match(section, /Моментален достъп/i);
  assert.equal((section.match(/class="inside-card"/g) || []).length, 4);
  assert.equal((section.match(/class="inside-card-icon"/g) || []).length, 4);
  assert.match(section, /Сигурно плащане чрез Stripe[\s\S]*Моментален достъп[\s\S]*Помощ при проблем с достъпа/);
  const trustLine = section.match(/<div class="program-trust-line"[\s\S]*?<\/div>/)?.[0] || "";
  assert.equal((trustLine.match(/<span\b/g) || []).length, 3);
  assert.doesNotMatch(section, /class="btn|Подходящо за играчи|Възможност за 1:1 надграждане|Фокус върху реална игра/);
  assert.match(css, /\.program-inside \.inside-grid\s*{\s*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.programs-page-main \.program-shop \.program-grid\s*{\s*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.program-trust-line span:not\(:last-child\)::after/);
  assert.match(css, /\.program-trust-line span::before/);
});

test("program storefront and product details include purchase trust", () => {
  const programs = read("programs.html");
  const shop = read("shop.js");

  assert.match(programs, /data-program-storefront/);
  assert.doesNotMatch(programs, /data-purchase-trust/);
  assert.match(shop, /Какво получаваш след покупка\?/);
  assert.match(shop, /Сигурно плащане/);
  assert.match(shop, /Плащаш безопасно чрез Stripe/);
  assert.match(shop, /Моментален достъп/);
  assert.match(shop, /Започваш веднага след покупка/);
  assert.match(shop, /Изпращане на имейл/);
  assert.match(shop, /Бърза помощ/);
  assert.match(shop, /<svg viewBox=/);
  assert.match(shop, /renderPurchaseTrust/);
});

test("programs FAQ and final CTA focus on choosing a program", () => {
  const html = read("programs.html");
  const faq = html.match(/<section class="faq[\s\S]*?<\/section>/)?.[0] || "";
  const cta = html.match(/<section class="final-cta[\s\S]*?<\/section>/)?.[0] || "";

  assert.equal((faq.match(/<details>/g) || []).length, 9);
  assert.match(faq, /Какво точно получавам с програмата\?/);
  assert.match(faq, /Какво да направя, ако имам проблем с достъпа\?/);
  assert.doesNotMatch(faq, /class="btn/);
  assert.match(cta, /Готов ли си да започнеш\?/i);
  assert.match(cta, /Избери върху какво искаш да работиш\./);
  assert.match(cta, /href="#programs">Разгледай програмите<\/a>/);
  assert.match(cta, /href="\/contact">Искам препоръка<\/a>/);
  assert.doesNotMatch(cta, /индивидуалн|тренировка/i);
});

test("legacy training routes redirect permanently to the canonical service page", () => {
  const config = JSON.parse(read("vercel.json"));
  const redirects = new Map(config.redirects.map(({ source, destination, permanent }) => [
    source,
    { destination, permanent },
  ]));

  [
    "/training",
    "/training/sofia",
    "/training/plovdiv",
    "/training/stara-zagora",
    "/training/parents",
    "/training/players",
  ].forEach((source) => {
    assert.deepEqual(redirects.get(source), {
      destination: "/individual-training",
      permanent: true,
    });
  });
});

test("active product pages expose product-specific sharing and structured data", () => {
  const activeProductPages = [
    ["technical-pack", "program-cover-technical-pack.webp"],
    ["strength-level-1", "program-cover-strength-level-1.webp"],
    ["strength-level-2", "program-cover-strength-level-2.webp"],
    ["strength-level-3", "program-cover-strength-level-3.webp"],
  ];

  activeProductPages.forEach(([folder, image]) => {
    const html = read(`programs/${folder}/index.html`);
    const structuredData = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    )?.[1];

    assert.match(html, /<meta property="og:type" content="product"/);
    assert.match(html, new RegExp(`<meta property="og:url" content="https://becomeprofootball\\.com/programs/${folder}"`));
    assert.match(html, new RegExp(`<meta property="og:image" content="https://becomeprofootball\\.com/assets/${image}"`));
    assert.ok(structuredData, `${folder} needs Product structured data`);

    const product = JSON.parse(structuredData);
    assert.equal(product["@type"], "Product");
    assert.equal(product.offers.price, "24.99");
    assert.equal(product.offers.priceCurrency, "EUR");
    assert.equal(product.offers.availability, "https://schema.org/InStock");
  });

  assert.match(read("programs/summer-program/index.html"), /<meta name="robots" content="noindex,follow"/);
});

test("every public page uses the shared footer", () => {
  const pages = [
    "index.html",
    "programs.html",
    "cart.html",
    "checkout.html",
    "coach.html",
    "contact.html",
    "faq.html",
    "players.html",
    "privacy-policy.html",
    "terms.html",
    "cookie-policy.html",
    "refund-policy.html",
    ...productPages.map(([folder]) => `programs/${folder}/index.html`),
  ];

  pages.forEach((page) => {
    const html = read(page);
    assert.equal((html.match(/data-site-footer/g) || []).length, 1, `${page} needs one footer mount`);
    assert.match(html, /script\.min\.js/);
  });

  const script = read("script.js");
  assert.match(script, /https:\/\/www\.instagram\.com\//);
  assert.match(script, /https:\/\/www\.tiktok\.com\//);
  assert.match(script, /mailto:become\.pro2024@gmail\.com/);
  assert.match(script, /tel:\+359897575257/);
  assert.match(script, /Онлайн футболни програми и индивидуални тренировки с Йордан Желев\./);
  assert.doesNotMatch(script, /Футболни програми и индивидуални тренировки за целенасочено развитие\./);
  assert.match(script, /\/privacy-policy/);
  assert.match(script, /\/terms/);
  assert.match(script, /\/cookie-policy/);
  assert.match(script, /\/refund-policy/);
});

test("legal pages and clean routes expose the required policies", () => {
  const legalPages = new Map([
    ["privacy-policy.html", "Политика за поверителност"],
    ["terms.html", "Общи условия"],
    ["cookie-policy.html", "Политика за бисквитки"],
    ["refund-policy.html", "Политика за възстановяване на суми"],
  ]);

  legalPages.forEach((heading, page) => {
    const html = read(page);
    assert.match(html, new RegExp(`<h1>${heading}</h1>`));
    assert.match(html, /Последна актуализация: 14 юни 2026 г\./);
    assert.match(html, /become\.pro2024@gmail\.com/);
    assert.match(html, /data-header/);
    assert.match(html, /data-site-footer/);
  });

  const config = JSON.parse(read("vercel.json"));
  const rewrites = new Map(config.rewrites.map(({ source, destination }) => [source, destination]));

  assert.equal(rewrites.get("/privacy-policy"), "/privacy-policy.html");
  assert.equal(rewrites.get("/terms"), "/terms.html");
  assert.equal(rewrites.get("/cookie-policy"), "/cookie-policy.html");
  assert.equal(rewrites.get("/refund-policy"), "/refund-policy.html");
});

test("mobile layout keeps stats compact and stacks footer and trust content", () => {
  const styles = read("styles.css");
  const homeStyles = read("styles.home.min.css");
  const homepageGuardrails = styles.slice(styles.lastIndexOf("Homepage mobile layout guardrails"));

  assert.match(styles, /@media \(max-width: 1060px\)[\s\S]*?\.hero-stats,[\s\S]*?\.purchase-trust-grid[\s\S]*?grid-template-columns: repeat\(2,/);
  assert.match(styles, /@media \(max-width: 620px\)[\s\S]*?\.footer-main,[\s\S]*?\.purchase-trust-grid[\s\S]*?grid-template-columns: 1fr/);
  assert.match(styles, /@media \(max-width: 720px\)[\s\S]*?\.player-grid,[\s\S]*?\.online-player-grid[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(styles, /\.coach-intro,[\s\S]*?padding-top: 112px/);
  assert.match(homepageGuardrails, /@media \(max-width: 1060px\)[\s\S]*?\.home-why[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(homepageGuardrails, /@media \(max-width: 720px\)[\s\S]*?\.home-path-cards,[\s\S]*?\.home-why,[\s\S]*?\.why-points[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(homeStyles, /@media \(max-width:720px\)\{\.home-path-panel,\.home-path-cards,\.home-why,\.why-points\{grid-template-columns:minmax\(0,1fr\)/);
});

test("cart exposes quantity, remove, total, and Stripe checkout controls", () => {
  const shop = read("shop.js");

  assert.match(shop, /Количество:\s*1/);
  assert.match(shop, /data-shop-remove/);
  assert.match(shop, /cart-summary-total/);
  assert.match(shop, /Продължи към плащане/);
  assert.match(shop, /\/api\/create-checkout-session/);
});

test("checkout is not blocked by a retired feature flag", () => {
  const endpoint = read("api/create-checkout-session.js");
  const shared = read("api/_shared.js");

  assert.doesNotMatch(shared, /CHECKOUT_ENABLED|isCheckoutEnabled/);
  assert.doesNotMatch(endpoint, /Плащанията са временно спрени|return sendJson\(res,\s*503/);
  assert.match(endpoint, /createStripeCheckoutSession/);
});

test("checkout still tolerates pending-order persistence failures when enabled", () => {
  const endpoint = read("api/create-checkout-session.js");

  assert.match(endpoint, /try\s*{\s*await upsertOrders\(/);
  assert.match(endpoint, /catch\s*\(persistenceError\)/);
  assert.match(endpoint, /console\.error\(\s*"Pending order persistence failed:"/);
  assert.match(endpoint, /return sendJson\(res,\s*200,\s*{\s*url:\s*session\.url/);
});

test("paid-order persistence failure does not block fulfillment email", () => {
  const webhook = read("api/stripe/webhook.js");
  const completedBlock = webhook.match(/const fulfillPaidCheckout = async[\s\S]*?\n};/)?.[0] || "";

  assert.match(completedBlock, /catch\s*\(persistenceError\)/);
  assert.match(completedBlock, /console\.error\(\s*"Paid order persistence failed:"/);
  assert.match(completedBlock, /paid_order_persistence_failed/);
  assert.match(completedBlock, /await sendFulfillmentEmails/);
  assert.match(webhook, /const result = await fulfillPaidCheckout/);
});

test("admin orders fall back to Stripe when the Supabase table is unavailable", () => {
  const endpoint = read("api/admin/orders.js");

  assert.match(endpoint, /try\s*{\s*const orders = await supabaseRequest/);
  assert.match(endpoint, /catch\s*\(supabaseError\)/);
  assert.match(endpoint, /console\.error\(\s*"Supabase orders unavailable:"/);
  assert.match(endpoint, /source:\s*"stripe-fallback"/);
});

test("contact form is a general inquiry form and does not create training requests", () => {
  const html = read("contact.html");
  const form = html.match(/<form\b[\s\S]*?<\/form>/i)?.[0] || "";

  assert.match(html, /Пиши ни за въпрос, програма или индивидуална тренировка/);
  assert.match(form, /name="name"/);
  assert.match(form, /name="phone"/);
  assert.match(form, /name="email"/);
  assert.match(form, /name="message"/);
  assert.doesNotMatch(form, /name="applicant_type"|name="city"|Моето дете|Себе си/i);
});

test("training requests support the legacy production schema until migration", () => {
  const publicEndpoint = read("api/training-requests.js");
  const adminEndpoint = read("api/admin/training-requests.js");

  assert.match(publicEndpoint, /isLegacyTrainingSchemaError/);
  assert.match(publicEndpoint, /request_type:\s*"training"/);
  assert.match(publicEndpoint, /catch\s*\(schemaError\)/);
  assert.match(adminEndpoint, /isLegacyTrainingSchemaError/);
  assert.match(adminEndpoint, /applicant_type:\s*request\.applicant_type\s*\|\|\s*request\.who/);
  assert.match(adminEndpoint, /status:\s*request\.status\s*\|\|\s*"new"/);
});

test("online-program FAQ describes automatic access after successful payment", () => {
  const html = read("faq.html");
  const extractSection = (id) => {
    const start = html.indexOf(`id="${id}"`);
    const end = html.indexOf("</section>", start);
    return html.slice(start, end);
  };
  const onlineFaq = ["faq-programs", "faq-access", "faq-payment"]
    .map(extractSection)
    .join("\n");
  const onlineProgramFaq = ["faq-programs", "faq-access"]
    .map((id) => {
      return extractSection(id);
    })
    .join("\n");

  assert.match(
    onlineFaq,
    /След успешно плащане получаваш автоматичен имейл с линк за достъп до програмата\./,
  );
  assert.doesNotMatch(onlineProgramFaq, /след заявка/i);
  assert.doesNotMatch(onlineProgramFaq, /уточняваме начина на плащане/i);
  assert.doesNotMatch(onlineProgramFaq, /изпрати запитване/i);
});

test("FAQ categories continue the premium accordion design below the hero", () => {
  const html = read("faq.html");
  const css = read("styles.css");
  const script = read("script.js");

  assert.equal((html.match(/class="faq-category-header"/g) || []).length, 6);
  assert.equal((html.match(/class="faq-category-intro"/g) || []).length, 6);
  assert.equal((html.match(/class="faq-category-mark"/g) || []).length, 6);
  assert.equal((html.match(/Кога получавам достъп до програмата\?/g) || []).length, 0);
  assert.match(css, /\.faq-category-card summary::after\s*{[^}]*content:\s*"\+"/s);
  assert.match(css, /\.faq-category-card details\[open\]/);
  assert.match(script, /\.faq details, \.faq-category-card details/);
});

test("homepage has no Program plus 1:1 primary option and players have no placeholders", () => {
  assert.doesNotMatch(read("index.html"), /Програма\s*\+\s*1:1/i);
  assert.doesNotMatch(
    read("players.html"),
    /Профилът ще бъде допълнен|Информацията ще бъде добавена след потвърждение/i,
  );
});
