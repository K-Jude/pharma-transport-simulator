import { useState } from "react";
import InputPanel from "./components/InputPanel";
import ResultCard from "./components/ResultCard";
import { CostBreakdownChart, AnnualCostChart, CarbonTaxBreakevenChart, Co2CompareChart } from "./components/Charts";
import { calcTransport } from "./utils/calculator";
import { PRODUCT_TYPES, DEFAULT_CARBON_TAX } from "./data/constants";
import "./index.css";

const DEFAULT_PARAMS = {
  productId: "bio",
  distance: 9000,
  weight: 500,
  annualVolume: 12,
  carbonTax: DEFAULT_CARBON_TAX,
};

export default function App() {
  const [params, setParams] = useState(DEFAULT_PARAMS);

  const product = PRODUCT_TYPES.find((p) => p.id === params.productId);

  const airResult = calcTransport({ mode: "air", ...params, product });
  const seaResult = calcTransport({ mode: "sea", ...params, product });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">💊</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">의약품 운송 방식 시뮬레이터</h1>
              <p className="text-sm text-gray-500">항공 vs 해상 — 비용·탄소배출·리스크 종합 비교</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* 좌측: 입력 패널 */}
          <div className="lg:col-span-1">
            <InputPanel params={params} onChange={setParams} />
          </div>

          {/* 우측: 결과 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 제품 정보 배지 */}
            <div className="flex flex-wrap gap-3 text-sm">
              <Badge label="제품 단가" value={`${product.unitValue.toLocaleString()}원/kg`} />
              <Badge label="유통기한" value={`${product.shelfLifeDays}일`} />
              <Badge label="온도 조건" value={product.tempRequirement} />
              <Badge label="연간 운송" value={`${params.annualVolume}회`} />
            </div>

            {/* 1회 결과 카드 */}
            <ResultCard air={airResult} sea={seaResult} />

            {/* 차트 영역 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CostBreakdownChart air={airResult} sea={seaResult} />
              <Co2CompareChart air={airResult} sea={seaResult} />
            </div>
            <CarbonTaxBreakevenChart params={params} product={product} />
            <AnnualCostChart params={params} product={product} />
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-400 py-6">
        * 시뮬레이션 결과는 참고용이며 실제 운임·규제는 별도 확인이 필요합니다.
      </footer>
    </div>
  );
}

function Badge({ label, value }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-semibold text-gray-700">{value}</p>
    </div>
  );
}
