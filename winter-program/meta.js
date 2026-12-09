(() => {
  const pixelId = "1828605081530118";
  const key = "bp_marketing_consent";
  const consent = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  function track(event, parameters, options) {
    if (consent() !== "granted" || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    if (!window.fbq) {
      const fbq = (...args) => fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
      Object.assign(fbq, { queue: [], push: fbq, loaded: true, version: "2.0" });
      window.fbq = window._fbq = fbq;
      fbq("init", pixelId);
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(script);
    }
    window.fbq("trackSingle", pixelId, event, parameters, options);
  }
  window.winterMetaTrack = track;
  if (!document.querySelector("#winter-purchase")) return;
  const choice = document.createElement("div");
  choice.style.cssText = "padding:16px;margin:12px auto;max-width:720px;color:white;background:#101c32;text-align:center";
  const label = document.createElement("p");
  const controls = document.createElement("div");
  const setChoice = value => {
    try { localStorage.setItem(key, value); } catch { return; }
    location.reload();
  };
  const pageEvent = () => track("PageView", {});
  function show() {
    const saved = consent();
    label.textContent = saved ? "Настройки за рекламни бисквитки" :
      "Разрешаваш ли рекламни бисквитки на Meta за измерване на посещения и покупки?";
    controls.replaceChildren();
    for (const [value, title] of [["granted", "Разрешавам"], ["denied", "Отказвам"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = title;
      button.style.cssText = "margin:6px;padding:8px 14px;cursor:pointer";
      button.addEventListener("click", () => setChoice(value));
      controls.append(button);
    }
  }
  choice.append(label, controls);
  document.querySelector("footer")?.before(choice);
  show();
  pageEvent();
})();
