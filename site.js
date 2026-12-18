// Scroll Wrapped website. Runs only in the visitor's browser: no cookies,
// no storage. Visits are counted with GoatCounter (count() below), which
// keeps no IP addresses and no visitor IDs.
(function () {
  var APP_ID = "6836153624";
  var PROVIDER_TOKEN = "129762920";

  // GoatCounter: dashboard at https://scrollwrapped.goatcounter.com. One small
  // request per count, straight from here (no outside script). Only on the
  // real site, so local previews and ?preview=tiktok don't count.
  var COUNTER = "https://scrollwrapped.goatcounter.com/count";
  var counting = location.hostname === "scrollwrapped.com" &&
    !/[?&]preview=/.test(location.search);
  function count(path, isEvent, title) {
    if (!counting) return;
    var q = "?p=" + encodeURIComponent(path) +
      (isEvent ? "&e=true" : "") +
      (title ? "&t=" + encodeURIComponent(title) : "") +
      (!isEvent && document.referrer ? "&r=" + encodeURIComponent(document.referrer) : "") +
      "&s=" + encodeURIComponent([screen.width, screen.height, window.devicePixelRatio || 1].join(",")) +
      "&rnd=" + Math.random().toString(36).slice(2);
    try {
      // keepalive lets the count finish even when the page is leaving for
      // the App Store straight away.
      fetch(COUNTER + q, { mode: "no-cors", keepalive: true, credentials: "omit" });
    } catch (e) {
      new Image().src = COUNTER + q;
    }
  }
  // /app/ and /get/ are the same bio link.
  var page = /^\/(app|get)\/?$/.test(location.pathname) ? "/app" : location.pathname;

  // The App Store campaign link, labelled so App Store Connect › Analytics ›
  // Campaigns shows where downloads came from.
  function storeLink(campaign) {
    return "https://apps.apple.com/app/apple-store/id" + APP_ID +
      "?pt=" + PROVIDER_TOKEN + "&ct=" + encodeURIComponent(campaign) + "&mt=8";
  }

  var ua = navigator.userAgent || "";
  var params = new URLSearchParams(location.search);
  // In-app browsers (TikTok's above all) block App Store links, so people
  // have to open the page in Safari first. TikTok names itself in its user
  // agent; other in-app browsers on iPhone leave out the "Safari/" that
  // Safari, Chrome, Firefox and Edge all send. ?preview=tiktok shows that
  // version anywhere.
  var namesTikTok = /musical_ly|BytedanceWebview|Bytedance|TikTok|trill_|aweme/i.test(ua);
  var iosInApp = /iPhone|iPad|iPod/i.test(ua) && !/Safari\//.test(ua);
  var inTikTok = namesTikTok || iosInApp || params.get("preview") === "tiktok";
  var onAndroid = /Android/i.test(ua);

  // The campaign label: ?via=<label>, or data-via on <html> (the /app and /get
  // bio pages, which are this page under another address). TikTok's "Open in
  // browser" opens the address that was tapped, so the bio must be /app for
  // Safari to go straight to the App Store. The bio page must not hop to
  // another address inside TikTok: on 18 Dec 2026 TikTok blocked the hop from
  // /app to /?via=tiktok_bio with its own "Open this link in your browser" page.
  var via = (params.get("via") || document.documentElement.getAttribute("data-via") || "").toLowerCase();
  if (!/^[a-z0-9_]{1,40}$/.test(via)) via = "";
  var campaign = via || "website";

  var root = document.documentElement;
  if (inTikTok) root.classList.add("in-tiktok");
  if (onAndroid) root.classList.add("on-android");

  // Someone who came from the bio link and has now opened the page in their
  // own browser has already chosen to download: take them straight there.
  if (via && !inTikTok && !onAndroid) {
    count("to-app-store-" + campaign, true, "Sent to the App Store (" + campaign + ")");
    location.replace(storeLink(campaign));
    return;
  }

  count(page, false, document.title);
  if (inTikTok) count("in-tiktok-" + campaign, true, "Opened inside TikTok (" + campaign + ")");

  document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll("[data-store]");
    var banner = document.querySelector(".tiktok-banner");
    buttons.forEach(function (button) {
      button.href = storeLink(campaign);
      if (!inTikTok) {
        button.addEventListener("click", function () {
          count("store-button-" + campaign, true, "Tapped App Store button (" + campaign + ")");
        });
      } else {
        // The link won't open inside TikTok: point at the instructions instead.
        button.addEventListener("click", function (event) {
          event.preventDefault();
          if (!banner) return;
          window.scrollTo({ top: 0, behavior: "smooth" });
          banner.classList.remove("nudge");
          void banner.offsetWidth;
          banner.classList.add("nudge");
        });
      }
    });
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  });
})();
