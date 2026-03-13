import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { calcTransport, calcBreakevenCarbonTax } from "../utils/calculator";
import { PRODUCT_TYPES } from "../data/constants";

export function CostBreakdownChart({ air, sea }) {
  const data = [
    { name: "기본 운송비", 항공: air.freightCost, 해상: sea.freightCost },
    { name: "탄소비용", 항공: air.carbonCost, 해상: sea.carbonCost },
    { name: "재고 유지비", 항공: air.inventoryCost, 해상: sea.inventoryCost },
    { name: "폐기 리스크", 항공: air.expiryRisk, 해상: sea.expiryRisk },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-4">비용 항목별 비교</h2>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
          <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
          <Legend />
          <Bar dataKey="항공" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="해상" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AnnualCostChart({ params, product }) {
  // 연간 횟수 1~52 변화에 따른 총비용 추이
  const data = [1, 4, 8, 12, 24, 36, 52].map((vol) => {
    const a = calcTransport({ mode: "air", distance: params.distance, weight: params.weight, carbonTax: params.carbonTax, product, annualVolume: vol });
    const s = calcTransport({ mode: "sea", distance: params.distance, weight: params.weight, carbonTax: params.carbonTax, product, annualVolume: vol });
    return { 횟수: `${vol}회`, 항공: a.annualTotal, 해상: s.annualTotal };
  });

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-4">연간 총비용 추이</h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="횟수" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
          <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
          <Legend />
          <Line type="monotone" dataKey="항공" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
          <Line type="monotone" dataKey="해상" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CarbonTaxBreakevenChart({ params, product }) {
  // 탄소세 0~300 변화에 따른 총비용
  const taxValues = [0, 25, 50, 75, 100, 125, 150, 175, 200, 250, 300];
  const data = taxValues.map((tax) => {
    const a = calcTransport({ mode: "air", distance: params.distance, weight: params.weight, carbonTax: tax, product, annualVolume: 1 });
    const s = calcTransport({ mode: "sea", distance: params.distance, weight: params.weight, carbonTax: tax, product, annualVolume: 1 });
    return { "탄소세(USD/ton)": tax, 항공: a.totalCost, 해상: s.totalCost };
  });

  const breakeven = calcBreakevenCarbonTax({ distance: params.distance, weight: params.weight, product });

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-1">탄소세에 따른 비용 변화</h2>
      {breakeven !== null && (
        <p className="text-sm text-orange-500 mb-3">
          손익분기 탄소세: <strong>${breakeven.toLocaleString()}/ton CO₂</strong>
          {" "}— 이 이상이면 해상이 유리
        </p>
      )}
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="탄소세(USD/ton)" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
          <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
          <Legend />
          {breakeven !== null && breakeven >= 0 && breakeven <= 300 && (
            <ReferenceLine x={breakeven} stroke="#f97316" strokeDasharray="4 4" label={{ value: "손익분기", fill: "#f97316", fontSize: 11 }} />
          )}
          <Line type="monotone" dataKey="항공" stroke="#3b82f6" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="해상" stroke="#10b981" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Co2CompareChart({ air, sea }) {
  const data = [
    { name: "CO₂ 배출량 (kg)", 항공: air.co2Kg, 해상: sea.co2Kg },
  ];

  const reduction = Math.round((1 - sea.co2Kg / air.co2Kg) * 100);

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-1">탄소 배출량 비교</h2>
      <p className="text-sm text-emerald-600 mb-3">
        해상 선택 시 CO₂ <strong>{reduction}% 감축</strong> 가능
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `${v.toLocaleString()}kg`} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => `${v.toLocaleString()} kg CO₂`} />
          <Legend />
          <Bar dataKey="항공" fill="#3b82f6" radius={[0, 4, 4, 0]} />
          <Bar dataKey="해상" fill="#10b981" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
