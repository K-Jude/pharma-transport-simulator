import { TRANSPORT, USD_TO_KRW } from "../data/constants";

/**
 * 운송 방식별 총 비용 및 탄소 배출량 계산
 * @param {object} params - 입력값
 * @param {string} params.mode - "air" | "sea"
 * @param {number} params.distance - 운송 거리 (km)
 * @param {number} params.weight - 운송량 (kg)
 * @param {number} params.carbonTax - 탄소세 (USD/ton CO₂)
 * @param {object} params.product - 제품 유형 객체
 * @param {number} params.annualVolume - 연간 운송 횟수
 * @returns {object} 계산 결과
 */
export function calcTransport({ mode, distance, weight, carbonTax, product, annualVolume }) {
  const t = TRANSPORT[mode];

  // 1) 기본 운송비 (USD)
  const freightCost = t.costPerKgKm * weight * distance;

  // 2) CO₂ 배출량 (kg)
  const co2Kg = t.co2PerKgKm * weight * distance;

  // 3) 탄소비용 (USD)
  const carbonCost = (co2Kg / 1000) * carbonTax;

  // 4) 재고 유지비: 리드타임 차이에서 발생하는 자본비용
  //    공식: 제품단가 × 중량 × 리드타임(일) × 연이자율(15%) / 365
  const inventoryCost = product.unitValue * weight * t.leadTimeDaysBase * 0.15 / 365 / USD_TO_KRW * USD_TO_KRW;
  // KRW로 계산 후 USD로 환산
  const inventoryCostUSD = (product.unitValue / USD_TO_KRW) * weight * t.leadTimeDaysBase * 0.15 / 365;

  // 5) 폐기 리스크 비용
  //    해상의 경우 리드타임이 길어 유통기한 초과 위험 존재
  const expiryRisk = mode === "sea"
    ? (t.leadTimeDaysBase / product.shelfLifeDays) * product.unitValue * weight * t.seaRiskMultiplier * 0.01 / USD_TO_KRW
    : (t.leadTimeDaysBase / product.shelfLifeDays) * product.unitValue * weight * 0.002 / USD_TO_KRW;

  // 6) 총비용 (USD)
  const totalCost = freightCost + carbonCost + inventoryCostUSD + expiryRisk;

  // 연간 총비용
  const annualTotal = totalCost * annualVolume;
  const annualCo2 = co2Kg * annualVolume;

  return {
    mode,
    label: t.label,
    color: t.color,
    freightCost: round(freightCost),
    carbonCost: round(carbonCost),
    inventoryCost: round(inventoryCostUSD),
    expiryRisk: round(expiryRisk),
    totalCost: round(totalCost),
    co2Kg: round(co2Kg),
    leadTime: t.leadTimeDaysBase,
    annualTotal: round(annualTotal),
    annualCo2: round(annualCo2),
  };
}

function round(v) {
  return Math.round(v * 100) / 100;
}

/**
 * 손익분기점 분석: 탄소세가 얼마일 때 해상이 유리해지는지
 */
export function calcBreakevenCarbonTax({ distance, weight, product }) {
  // 항공 운송비 - 해상 운송비 = (해상 탄소량 - 항공 탄소량) × 탄소세 를 역산
  const airFreight = TRANSPORT.air.costPerKgKm * weight * distance;
  const seaFreight = TRANSPORT.sea.costPerKgKm * weight * distance;
  const airCo2Ton = TRANSPORT.air.co2PerKgKm * weight * distance / 1000;
  const seaCo2Ton = TRANSPORT.sea.co2PerKgKm * weight * distance / 1000;

  // 재고비 차이
  const airInventory = (product.unitValue / USD_TO_KRW) * weight * TRANSPORT.air.leadTimeDaysBase * 0.15 / 365;
  const seaInventory = (product.unitValue / USD_TO_KRW) * weight * TRANSPORT.sea.leadTimeDaysBase * 0.15 / 365;

  // 항공 폐기 리스크
  const airExpiry = (TRANSPORT.air.leadTimeDaysBase / product.shelfLifeDays) * product.unitValue * weight * 0.002 / USD_TO_KRW;
  const seaExpiry = (TRANSPORT.sea.leadTimeDaysBase / product.shelfLifeDays) * product.unitValue * weight * product.seaRiskMultiplier * 0.01 / USD_TO_KRW;

  // 탄소세 제외 비용 차이 (해상 - 항공)
  const nonCarbonDiff = (seaFreight + seaInventory + seaExpiry) - (airFreight + airInventory + airExpiry);
  // 탄소 배출량 차이 (항공 - 해상) in ton
  const co2Diff = airCo2Ton - seaCo2Ton;

  if (co2Diff <= 0) return null;

  // 손익분기 탄소세 = (비탄소비용 차이) / (탄소 배출량 차이)
  const breakeven = nonCarbonDiff / co2Diff;
  return round(breakeven);
}
