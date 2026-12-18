// Scroll Wrapped website. Runs only in the visitor's browser: no cookies,
// no storage, no analytics, nothing sent anywhere.
(function () {
  var APP_ID = "6836153624";
  var PROVIDER_TOKEN = "129762920";

  // The App Store campaign link, labelled so App Store Connect › Analytics ›
  // Campaigns shows where downloads came from.
  function storeLink(campaign) {
    return "https://apps.apple.com/app/apple-store/id" + APP_ID +
      "?pt=" + PROVIDER_TOKEN + "&ct=" + encodeURIComponent(campaign) + "&mt=8";
  }

  var ua = navigator.userAgent || "";
  var params = new URLSearchParams(location.search);
  // TikTok's in-app browser blocks App Store links, so people have to open
  // the page in Safari first. ?preview=tiktok shows that version anywhere.
  var inTikTok = /musical_ly|BytedanceWebview|Bytedance|TikTok|trill_|aweme/i.test(ua) ||
    params.get("preview") === "tiktok";
  var onAndroid = /Android/i.test(ua);

  // ?via=<label> names the campaign (set by /get, the TikTok bio link).
  var via = (params.get("via") || "").toLowerCase();
  if (!/^[a-z0-9_]{1,40}$/.test(via)) via = "";
  var campaign = via || "website";

  // Inside TikTok, reload once as ?via=tiktok_bio, so that "Open in browser"
  // opens that address and goes straight to the App Store (below) instead of
  // showing this page again. TikTok ignored a silent history.replaceState
  // (tested 18 Dec 2026), so this is a real navigation; it runs in the head,
  // before anything is drawn. Not for ?preview=tiktok.
  if (inTikTok && !via && !onAndroid && params.get("preview") !== "tiktok") {
    params.set("via", "tiktok_bio");
    location.replace(location.pathname + "?" + params.toString() + location.hash);
    return;
  }

  var root = document.documentElement;
  if (inTikTok) root.classList.add("in-tiktok");
  if (onAndroid) root.classList.add("on-android");

  // Someone who came from the bio link and has now opened the page in their
  // own browser has already chosen to download: take them straight there.
  if (via && !inTikTok && !onAndroid) {
    location.replace(storeLink(campaign));
    return;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll("[data-store]");
    var banner = document.querySelector(".tiktok-banner");
    buttons.forEach(function (button) {
      button.href = storeLink(campaign);
      if (inTikTok) {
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
