import { PRODUCT_TYPES, DEFAULT_CARBON_TAX } from "../data/constants";

export default function InputPanel({ params, onChange }) {
  const handleChange = (key, value) => {
    onChange({ ...params, [key]: value });
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3">입력 설정</h2>

      {/* 제품 유형 */}
      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-2">제품 유형</label>
        <div className="space-y-2">
          {PRODUCT_TYPES.map((p) => (
            <label key={p.id} className="flex items-start gap-3 cursor-pointer group">
              <input
                type="radio"
                name="product"
                value={p.id}
                checked={params.productId === p.id}
                onChange={() => handleChange("productId", p.id)}
                className="mt-1 accent-blue-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">{p.label}</span>
                <p className="text-xs text-gray-400">{p.tempRequirement} · 유통기한 {p.shelfLifeDays}일</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* 운송 거리 */}
      <SliderField
        label="운송 거리"
        value={params.distance}
        min={500}
        max={20000}
        step={500}
        unit="km"
        presets={[
          { label: "한국→일본", value: 1200 },
          { label: "한국→유럽", value: 9000 },
          { label: "한국→미국", value: 11000 },
        ]}
        onChange={(v) => handleChange("distance", v)}
      />

      {/* 운송량 */}
      <SliderField
        label="1회 운송량"
        value={params.weight}
        min={100}
        max={10000}
        step={100}
        unit="kg"
        onChange={(v) => handleChange("weight", v)}
      />

      {/* 연간 횟수 */}
      <SliderField
        label="연간 운송 횟수"
        value={params.annualVolume}
        min={1}
        max={52}
        step={1}
        unit="회/년"
        onChange={(v) => handleChange("annualVolume", v)}
      />

      {/* 탄소세 */}
      <SliderField
        label="탄소세 단가"
        value={params.carbonTax}
        min={0}
        max={300}
        step={5}
        unit="USD/ton CO₂"
        presets={[
          { label: "현재 EU", value: 85 },
          { label: "2030 목표", value: 150 },
        ]}
        onChange={(v) => handleChange("carbonTax", v)}
      />
    </div>
  );
}

function SliderField({ label, value, min, max, step, unit, presets, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-semibold text-gray-600">{label}</label>
        <span className="text-sm font-bold text-blue-600">
          {value.toLocaleString()} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-500"
      />
      <div className="flex items-center justify-between text-xs text-gray-400 mt-1">
        <span>{min.toLocaleString()}</span>
        <span>{max.toLocaleString()}</span>
      </div>
      {presets && (
        <div className="flex gap-2 mt-2 flex-wrap">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => onChange(p.value)}
              className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                value === p.value
                  ? "bg-blue-500 text-white border-blue-500"
                  : "border-gray-300 text-gray-500 hover:border-blue-400"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
