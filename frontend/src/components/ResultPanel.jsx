import { useState } from 'react'
import ConvergenceChart from './ConvergenceChart.jsx'
import { fmt, fmtTime } from '../format.js'

export default function ResultPanel({ result, loading, error, history, selectedId, onSelect }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">2</span>
        <h2 className="text-base font-semibold text-slate-900">Kết quả</h2>
        {result && (
          <span className="ml-auto text-xs text-slate-400">
            Chạy lúc {result.at.toLocaleTimeString('vi-VN')}
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <p className="font-semibold">{error.message}</p>
          {error.details.length > 0 && (
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {error.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {loading && !result && <LoadingState />}
      {!loading && !result && !error && <EmptyState />}

      {result && (
        <div className={`space-y-6 transition-opacity ${loading ? 'pointer-events-none opacity-50' : ''}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Best fitness" value={fmt(result.best_fitness)} accent />
            <Stat label="Hàm mục tiêu" value={result.function} sub={`dim = ${result.params.dim}`} />
            <Stat label="Thời gian chạy" value={fmtTime(result.elapsed_ms)} sub={`${result.iterations.toLocaleString('vi-VN')} vòng lặp`} />
            <Stat label="Số lần đánh giá" value={result.evaluations.toLocaleString('vi-VN')} sub={`NP = ${result.params.NP}`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4 lg:col-span-2">
              <ConvergenceChart convergence={result.convergence} label={`TSO (${result.function})`} />
            </div>
            <XBestList x={result.x_best} />
          </div>

          {history.length > 1 && <History history={history} selectedId={selectedId} onSelect={onSelect} />}
        </div>
      )}
    </section>
  )
}

function Stat({ label, value, sub, accent }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? 'border-sky-200 bg-sky-50' : 'border-slate-200 bg-slate-50/60'}`}>
      <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
      <p className={`mt-1 truncate font-mono text-lg font-semibold ${accent ? 'text-sky-700' : 'text-slate-900'}`} title={value}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  )
}

function XBestList({ x }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(`[${x.join(', ')}]`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex max-h-[26rem] flex-col rounded-xl border border-slate-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">
          Nghiệm tối ưu X<sub>best</sub> <span className="font-normal text-slate-400">({x.length} chiều)</span>
        </h3>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
        >
          {copied ? '✓ Đã sao chép' : 'Sao chép'}
        </button>
      </div>
      <div className="-mx-1 flex-1 overflow-y-auto px-1">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-400">
            <tr>
              <th className="py-1 font-medium">Biến</th>
              <th className="py-1 text-right font-medium">Giá trị</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {x.map((v, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="py-1 text-slate-500">x[{i + 1}]</td>
                <td className="py-1 text-right text-slate-800">{fmt(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function History({ history, selectedId, onSelect }) {
  return (
    <div className="rounded-xl border border-slate-200">
      <h3 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700">
        Lịch sử chạy <span className="font-normal text-slate-400">(bấm để xem lại)</span>
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              {['Thời điểm', 'Hàm', 'dim', 'NP', 't_max', 'Best fitness', 'Thời gian'].map((h) => (
                <th key={h} className="px-4 py-2 font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr
                key={h.id}
                onClick={() => onSelect(h.id)}
                className={`cursor-pointer border-t border-slate-100 transition hover:bg-sky-50/60 ${
                  h.id === selectedId ? 'bg-sky-50' : ''
                }`}
              >
                <td className="px-4 py-2 text-slate-500">{h.at.toLocaleTimeString('vi-VN')}</td>
                <td className="px-4 py-2">{h.function}</td>
                <td className="px-4 py-2 font-mono">{h.params.dim}</td>
                <td className="px-4 py-2 font-mono">{h.params.NP}</td>
                <td className="px-4 py-2 font-mono">{h.params.t_max}</td>
                <td className="px-4 py-2 font-mono font-semibold text-sky-700">{fmt(h.best_fitness)}</td>
                <td className="px-4 py-2 font-mono text-slate-500">{fmtTime(h.elapsed_ms)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-xl border-2 border-dashed border-slate-200 py-16 text-center">
      <div className="text-4xl">📈</div>
      <p className="mt-3 font-medium text-slate-700">Chưa có kết quả</p>
      <p className="mt-1 text-sm text-slate-400">Nhập tham số ở trên và bấm “Chạy thuật toán”.</p>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="grid place-items-center rounded-xl border border-slate-200 bg-slate-50/60 py-16 text-center">
      <span className="size-9 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
      <p className="mt-4 font-medium text-slate-700">Bầy cá ngừ đang săn mồi…</p>
      <p className="mt-1 text-sm text-slate-400">Backend Python đang chạy thuật toán TSO.</p>
    </div>
  )
}
