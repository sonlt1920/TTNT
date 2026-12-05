import { useEffect, useRef, useState } from 'react'
import ParamForm from './components/ParamForm.jsx'
import ResultPanel from './components/ResultPanel.jsx'

export const DEFAULT_PARAMS = {
  function: 'sphere',
  dim: '30',
  lb: '-100',
  ub: '100',
  NP: '50',
  t_max: '1000',
  a: '0.7',
  z: '0.05',
  seed: '',
}

// Dùng khi chưa kết nối được backend
const FALLBACK_FUNCTIONS = [
  { id: 'sphere', name: 'Sphere', lb: -100, ub: 100 },
  { id: 'rastrigin', name: 'Rastrigin', lb: -5.12, ub: 5.12 },
]

export default function App() {
  const [functions, setFunctions] = useState(FALLBACK_FUNCTIONS)
  const [backendOk, setBackendOk] = useState(null)
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => {
    fetch('/api/functions')
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((list) => {
        setFunctions(list)
        setBackendOk(true)
      })
      .catch(() => setBackendOk(false))
  }, [])

  async function run() {
    setLoading(true)
    setError(null)
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError({
          message: data?.error ?? `Lỗi máy chủ (HTTP ${res.status}).`,
          details: data?.details ?? [],
        })
        return
      }
      const entry = { ...data, id: Date.now(), at: new Date() }
      setHistory((h) => [entry, ...h].slice(0, 10))
      setSelectedId(entry.id)
      setBackendOk(true)
    } catch (e) {
      if (e.name === 'AbortError') {
        setError({ message: 'Đã huỷ yêu cầu.', details: [] })
      } else {
        setBackendOk(false)
        setError({
          message: 'Không kết nối được backend Python.',
          details: ['Hãy chạy: python backend/app.py (cổng 5000).'],
        })
      }
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  const result = history.find((h) => h.id === selectedId) ?? null

  return (
    <div className="min-h-screen text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-2xl shadow">
              🐟
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">Tuna Swarm Optimization</h1>
              <p className="text-sm text-slate-500">Thuật toán tối ưu bầy cá ngừ (TSO)</p>
            </div>
          </div>
          <BackendBadge ok={backendOk} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <ParamForm
          functions={functions}
          params={params}
          setParams={setParams}
          loading={loading}
          onRun={run}
          onCancel={() => abortRef.current?.abort()}
          onReset={() => setParams(DEFAULT_PARAMS)}
        />
        <ResultPanel
          result={result}
          loading={loading}
          error={error}
          history={history}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </main>
    </div>
  )
}

function BackendBadge({ ok }) {
  const cfg =
    ok === null
      ? ['bg-slate-100 text-slate-600', 'bg-slate-400', 'Đang kiểm tra…']
      : ok
        ? ['bg-emerald-50 text-emerald-700', 'bg-emerald-500', 'Backend Python: đã kết nối']
        : ['bg-rose-50 text-rose-700', 'bg-rose-500', 'Backend Python: mất kết nối']
  return (
    <span className={`hidden items-center gap-2 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${cfg[0]}`}>
      <span className={`size-2 rounded-full ${cfg[1]}`} />
      {cfg[2]}
    </span>
  )
}
