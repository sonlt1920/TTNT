const FIELDS = [
  { key: 'dim', label: 'Số chiều (dim)', hint: 'Số biến cần tối ưu', step: 1, min: 1 },
  { key: 'lb', label: 'Cận dưới (lb)', hint: 'Giới hạn dưới mỗi biến', step: 'any' },
  { key: 'ub', label: 'Cận trên (ub)', hint: 'Giới hạn trên mỗi biến', step: 'any' },
  { key: 'NP', label: 'Quần thể (NP)', hint: 'Số cá ngừ trong bầy', step: 1, min: 2 },
  { key: 't_max', label: 'Số vòng lặp (t_max)', hint: 'Số thế hệ tối đa', step: 1, min: 1 },
  { key: 'a', label: 'Hệ số a', hint: 'Trong [0, 1], mặc định 0.7', step: 0.05, min: 0, max: 1 },
  { key: 'z', label: 'Xác suất z', hint: 'Trong [0, 1], mặc định 0.05', step: 0.01, min: 0, max: 1 },
  { key: 'seed', label: 'Seed (tuỳ chọn)', hint: 'Để trống = ngẫu nhiên', step: 1, min: 0, placeholder: 'ngẫu nhiên' },
]

export default function ParamForm({ functions, params, setParams, loading, onRun, onCancel, onReset }) {
  const set = (key) => (e) => setParams((p) => ({ ...p, [key]: e.target.value }))

  function changeFunction(e) {
    const f = functions.find((x) => x.id === e.target.value)
    setParams((p) => ({ ...p, function: e.target.value, ...(f && { lb: String(f.lb), ub: String(f.ub) }) }))
  }

  function submit(e) {
    e.preventDefault()
    if (!loading) onRun()
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-sky-100 text-sm font-bold text-sky-700">1</span>
        <h2 className="text-base font-semibold text-slate-900">Tham số đầu vào</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Hàm mục tiêu</span>
          <select value={params.function} onChange={changeFunction} disabled={loading} className="field-input">
            {functions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-slate-400">Tự điền cận mặc định</span>
        </label>

        {FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{f.label}</span>
            <input
              type="number"
              inputMode="decimal"
              value={params[f.key]}
              onChange={set(f.key)}
              step={f.step}
              min={f.min}
              max={f.max}
              placeholder={f.placeholder}
              required={f.key !== 'seed'}
              disabled={loading}
              className="field-input font-mono"
            />
            <span className="mt-1 block text-xs text-slate-400">{f.hint}</span>
          </label>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-sky-400"
        >
          {loading ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.34-5.89a1.5 1.5 0 0 0 0-2.54L6.3 2.84Z" />
            </svg>
          )}
          {loading ? 'Đang chạy…' : 'Chạy thuật toán'}
        </button>

        {loading ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Huỷ
          </button>
        ) : (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Đặt lại mặc định
          </button>
        )}

        <span className="text-xs text-slate-400">Nhấn Enter trong ô nhập để chạy nhanh.</span>
      </div>
    </form>
  )
}
