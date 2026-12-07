// Public product information. Delivery links belong only in server configuration.
const winterProgram = {
  productId: "winter-program-2026-27",
  name: "Become Pro — Winter Program 2026/27",
  weeks: 4,
  currency: "EUR",
  priceMinor: 4999,
  regularPriceMinor: null,
  launchEndsAt: "2026-12-31T23:59:59+02:00",
  timeZone: "Europe/Sofia",
  offerAt(now = Date.now()) {
    const until = Date.parse(this.launchEndsAt) + 1000;
    const launch = now < until;
    const price = launch ? this.priceMinor : this.regularPriceMinor;
    const priced = Number.isSafeInteger(price) && price > 0 && (launch || price > this.priceMinor);
    // Checkout can open through the advertised deadline; an already-open session may finish shortly after it.
    const sessionWindow = Boolean(price);
    return {launch, until, price: priced ? price : null, sessionWindow};
  },
  salesEnabled: true,
  delivery: "След потвърдено плащане получаваш достъп до PDF файла на екрана. Изпращаме линк и на имейла, използван при плащането.",
  // Approved sample images only: { title, src, alt }.
  previews: [
  {
    "title": "Въведение в програмата",
    "src": "/winter-program/media/sample-2025-introduction.webp",
    "thumb": "/winter-program/media/thumb-sample-2025-introduction.webp",
    "alt": "Въведение в програмата — примерна страница от предишно издание"
  },
  {
    "title": "Как да следваш тренировките",
    "src": "/winter-program/media/sample-2025-reading.webp",
    "thumb": "/winter-program/media/thumb-sample-2025-reading.webp",
    "alt": "Как да следваш тренировките — примерна страница от предишно издание"
  },
  {
    "title": "Примерен седмичен план",
    "src": "/winter-program/media/sample-2025-week.webp",
    "thumb": "/winter-program/media/thumb-sample-2025-week.webp",
    "alt": "Примерен седмичен план — примерна страница от предишно издание"
  }
],
  tracks: [
    { title: "Силова и физическа подготовка", description: "Развивай силата, издръжливостта и двигателните си качества чрез целенасочени тренировки, съобразени с възрастта ти.", video: "/winter-program/media/hurdles.mp4", poster: "/winter-program/media/hurdles.webp", exercise: "Координация с препятствия и пас" },
    { title: "Скоростна и бегова подготовка", description: "Работи върху първите крачки, ускорението, скоростта и експлозивността — качества, които имат пряко приложение на терена.", video: "/assets/videos/individual-speed-explosiveness.mp4", poster: "/assets/videos/individual-speed-explosiveness-540.webp", exercise: "Първи крачки и ускорение" },
    { title: "Техническа подготовка", description: "Подобрявай контрола на топката, първото докосване, подаванията и завършващия удар чрез структурирани упражнения.", video: "/winter-program/media/finish.mp4", poster: "/winter-program/media/finish.webp", exercise: "Завършващ удар под ъгъл" }
  ],
  bonuses: [
    { mark: "80+", excerpt: "/winter-program/media/excerpt-2025-mastery.webp", title: "Ball Mastery", detail: "Над 80 упражнения за контрол на топката, включително тренировки с над 1000 докосвания." },
    { mark: "Преди / След", excerpt: "/winter-program/media/excerpt-2025-nutrition.webp", title: "Хранителен наръчник", detail: "Практически насоки за хранене преди и след тренировка или мач, за енергия и възстановяване." },
    { mark: "Viber", excerpt: "/winter-program/media/excerpt-2025-community.webp", title: "Футболна интелигентност", detail: "Общност с ежедневни задачи за анализ на игрови ситуации и вземане на решения." }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = winterProgram;
else window.winterProgram = winterProgram;
