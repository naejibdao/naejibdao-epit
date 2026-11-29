/* =========================================================
   내집다오 공통 스크립트
   - 네이버 검색광고 자동추적 파라미터(n_query / n_keyword / n_rank …) 보존
   - 페이지 내부 이동 시 파라미터 자동 전달
   - 전화·폼 버튼 클릭 이벤트 기록(dataLayer / GA4)
   - config.js 에 ID를 넣으면 GA4 · 네이버 애널리틱스 자동 로드
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.NJD_CONFIG || {};
  var KEYS = CFG.trackKeys || ["n_query", "n_keyword", "n_rank"];

  /* ---------- 1. 파라미터 수집(최초 유입값 유지) ---------- */
  var params = {};
  try {
    params = JSON.parse(sessionStorage.getItem("njd_params") || "{}") || {};
  } catch (e) {
    params = {};
  }

  try {
    var q = new URLSearchParams(window.location.search);
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      var v = q.get(k);
      if (v) params[k] = v;
    }
    sessionStorage.setItem("njd_params", JSON.stringify(params));
  } catch (e) {
    /* URLSearchParams 미지원 브라우저는 파라미터 보존만 건너뜀 */
  }

  window.NJD = { params: params };

  /* ---------- 2. 내부 링크에 파라미터 이어붙이기 ---------- */
  function patchLinks() {
    if (!Object.keys(params).length) return;
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute("href");
      if (!href || /^(tel:|mailto:|sms:|javascript:|#)/i.test(href)) continue;
      var url;
      try {
        url = new URL(href, window.location.href);
      } catch (e) {
        continue;
      }
      if (url.host !== window.location.host) continue; // 외부(네이버 폼·지도) 링크는 그대로 둠
      for (var j = 0; j < KEYS.length; j++) {
        var key = KEYS[j];
        if (params[key] && !url.searchParams.has(key)) {
          url.searchParams.set(key, params[key]);
        }
      }
      a.setAttribute("href", url.pathname + url.search + url.hash);
    }
  }

  /* ---------- 3. 이벤트 기록 ---------- */
  window.dataLayer = window.dataLayer || [];

  window.njdTrack = function (name, extra) {
    var data = {
      event: name,
      page_id: document.body ? document.body.getAttribute("data-page") || "" : "",
      n_query: params.n_query || "",
      n_keyword: params.n_keyword || "",
      n_rank: params.n_rank || "",
      n_media: params.n_media || ""
    };
    if (extra) {
      for (var key in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, key)) data[key] = extra[key];
      }
    }
    try {
      window.dataLayer.push(data);
    } catch (e) {}
    if (window.gtag) {
      var ga = { page_id: data.page_id, n_query: data.n_query, n_keyword: data.n_keyword };
      if (extra) for (var k2 in extra) if (Object.prototype.hasOwnProperty.call(extra, k2)) ga[k2] = extra[k2];
      window.gtag("event", name, ga);
    }
  };

  function bindClicks() {
    var nodes = document.querySelectorAll("[data-track]");
    for (var i = 0; i < nodes.length; i++) {
      (function (el) {
        el.addEventListener("click", function () {
          window.njdTrack(el.getAttribute("data-track"), {
            cta_label: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40),
            cta_place: el.getAttribute("data-place") || ""
          });
        });
      })(nodes[i]);
    }
  }

  /* ---------- 4. GA4 ---------- */
  if (CFG.ga4MeasurementId) {
    var gs = document.createElement("script");
    gs.async = true;
    gs.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.ga4MeasurementId);
    document.head.appendChild(gs);

    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", CFG.ga4MeasurementId);
  }

  /* ---------- 5. 네이버 애널리틱스 ---------- */
  if (CFG.naverAnalyticsId) {
    // wcslog.js 가 로드되는 즉시 페이지뷰를 보낼 수 있으므로, wa 값은 스크립트 삽입 전에 설정합니다.
    window.wcs_add = window.wcs_add || {};
    window.wcs_add["wa"] = CFG.naverAnalyticsId;
    var ns = document.createElement("script");
    ns.async = true;
    ns.src = "https://wcs.naver.net/wcslog.js";
    ns.onload = function () {
      if (window.wcs) {
        window.wcs.inflow();
        window.wcs_do();
      }
    };
    document.head.appendChild(ns);
  }

  /* ---------- 6. 실행 ---------- */
  function init() {
    patchLinks();
    bindClicks();
    if (params.n_query || params.n_keyword) {
      window.njdTrack("ad_landing", { landing_path: window.location.pathname });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
