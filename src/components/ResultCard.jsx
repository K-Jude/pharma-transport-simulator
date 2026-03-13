export default function ResultCard({ air, sea }) {
  const winner = air.totalCost <= sea.totalCost ? "air" : "sea";
  const saving = Math.abs(air.totalCost - sea.totalCost);
  const co2Saving = air.co2Kg - sea.co2Kg;

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3">1회 운송 비교 결과</h2>

      <div className="grid grid-cols-2 gap-4">
        <ModeCard result={air} isWinner={winner === "air"} />
        <ModeCard result={sea} isWinner={winner === "sea"} />
      </div>

      {/* 요약 배너 */}
      <div className={`rounded-xl p-4 text-center ${winner === "air" ? "bg-blue-50 border border-blue-200" : "bg-emerald-50 border border-emerald-200"}`}>
        <p className="text-sm text-gray-500">현재 조건에서는</p>
        <p className={`text-2xl font-bold ${winner === "air" ? "text-blue-600" : "text-emerald-600"}`}>
          {winner === "air" ? "✈️ 항공운송" : "🚢 해상운송"}이 유리
        </p>
        <p className="text-sm text-gray-600 mt-1">
          비용 절감: <strong>${saving.toLocaleString()}</strong> ·
          CO₂ 절감: <strong>{co2Saving.toLocaleString()} kg</strong> (해상 선택 시)
        </p>
      </div>

      {/* 비용 세부 항목 비교표 */}
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-400 text-xs uppercase">
            <th className="text-left py-1">항목</th>
            <th className="text-right py-1 text-blue-500">항공</th>
            <th className="text-right py-1 text-emerald-500">해상</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          <Row label="기본 운송비" air={air.freightCost} sea={sea.freightCost} />
          <Row label="탄소비용" air={air.carbonCost} sea={sea.carbonCost} />
          <Row label="재고 유지비" air={air.inventoryCost} sea={sea.inventoryCost} />
          <Row label="폐기 리스크" air={air.expiryRisk} sea={sea.expiryRisk} />
          <Row label="합계 (USD)" air={air.totalCost} sea={sea.totalCost} bold />
        </tbody>
      </table>
    </div>
  );
}

function ModeCard({ result, isWinner }) {
  return (
    <div className={`rounded-xl p-4 border-2 ${isWinner ? "border-emerald-400 bg-emerald-50" : "border-gray-100 bg-gray-50"}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-gray-700">{result.label}</span>
        {isWinner && <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full">추천</span>}
      </div>
      <p className="text-2xl font-bold" style={{ color: result.color }}>${result.totalCost.toLocaleString()}</p>
      <p className="text-xs text-gray-500 mt-1">CO₂ {result.co2Kg.toLocaleString()} kg</p>
      <p className="text-xs text-gray-400">리드타임 {result.leadTime}일</p>
    </div>
  );
}

function Row({ label, air, sea, bold }) {
  const cls = bold ? "font-bold text-gray-800" : "text-gray-600";
  return (
    <tr className={cls}>
      <td className="py-1.5">{label}</td>
      <td className="text-right py-1.5">${air.toLocaleString()}</td>
      <td className="text-right py-1.5">${sea.toLocaleString()}</td>
    </tr>
  );
}
