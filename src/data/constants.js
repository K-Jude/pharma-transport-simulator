// 제품 유형별 특성
export const PRODUCT_TYPES = [
  {
    id: "bio",
    label: "바이오의약품 (백신·항체)",
    unitValue: 50000,       // 원/kg (제품 단가)
    shelfLifeDays: 180,     // 유통기한(일)
    tempRequirement: "냉장 (2~8°C)",
    seaRiskMultiplier: 1.8, // 해상 온도이탈 위험 계수
  },
  {
    id: "general",
    label: "일반의약품 (완제품)",
    unitValue: 5000,
    shelfLifeDays: 730,
    tempRequirement: "상온 (15~25°C)",
    seaRiskMultiplier: 1.1,
  },
  {
    id: "material",
    label: "원료의약품 (API)",
    unitValue: 20000,
    shelfLifeDays: 365,
    tempRequirement: "냉장 또는 상온",
    seaRiskMultiplier: 1.3,
  },
];

// 운송 수단별 기본 단가 및 배출량
export const TRANSPORT = {
  air: {
    label: "항공운송",
    color: "#3b82f6",       // blue
    costPerKgKm: 0.006,     // USD/kg·km
    co2PerKgKm: 0.00060,    // kg CO₂/kg·km  (IATA 기준)
    leadTimeDaysBase: 3,    // 기본 리드타임(일)
    delayProbability: 0.05, // 지연 확률
    minLeadTime: 1,
    maxLeadTime: 5,
  },
  sea: {
    label: "해상운송",
    color: "#10b981",       // green
    costPerKgKm: 0.0003,    // USD/kg·km
    co2PerKgKm: 0.000016,   // kg CO₂/kg·km  (IMO 기준)
    leadTimeDaysBase: 28,   // 기본 리드타임(일)
    delayProbability: 0.12,
    minLeadTime: 14,
    maxLeadTime: 42,
  },
};

// 탄소세 기본값 (USD/ton CO₂)
export const DEFAULT_CARBON_TAX = 85; // EU ETS 2024 기준

// 환율 (USD → KRW)
export const USD_TO_KRW = 1350;
