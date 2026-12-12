/* =========================================================
   내집다오 사이트 설정 파일 — 여기 한 줄만 채우면 분석이 켜집니다.

   1) GA4 를 쓸 경우:  ga4MeasurementId: "G-XXXXXXXXXX"
   2) 네이버 애널리틱스를 쓸 경우: naverAnalyticsId: "사이트ID"
      (네이버 애널리틱스 > 사이트 관리에서 확인하는 값)

   값이 비어 있으면 아무 스크립트도 불러오지 않습니다(페이지 속도 영향 없음).
   수정 후 저장만 하면 모든 페이지(index / doanxi / epit)에 함께 적용됩니다.
   ========================================================= */
window.NJD_CONFIG = {
  ga4MeasurementId: "G-RP8Q4GQDVM",   // ← 예: "G-ABC1234XYZ"
  naverAnalyticsId: "1fe44cb53b018b0",   // ← 예: "1234567"

  // 네이버 애널리틱스 전환(관심 등록 완료) 기록용 전환ID.
  // 네이버 애널리틱스 > 전환 관리에서 전환을 만들면 나오는 값을 넣으면 켜집니다.
  // 비워 두면 GA4(generate_lead) 이벤트만 기록됩니다.
  naverConvId: "",

  // 광고 유입 파라미터 보존 목록 (네이버 검색광고 자동추적 + UTM)
  trackKeys: [
    "n_query", "n_keyword", "n_rank", "n_media", "n_ad_group", "n_ad",
    "n_campaign", "n_source", "n_ad_type", "n_keyword_id",
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
    "gclid", "fbclid"
  ]
};
