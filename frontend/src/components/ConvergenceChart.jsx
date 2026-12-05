import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmt } from '../format.js'

export default function ConvergenceChart({ convergence, label }) {
  const [scale, setScale] = useState('log')

  const { data, hasNonPositive } = useMemo(() => {
    const { iteration, best } = convergence
    let hasNonPositive = false
    const data = iteration.map((t, i) => {
      const v = best[i]
      if (v <= 0) hasNonPositive = true
      return { t, best: v, logBest: v > 0 ? v : null }
    })
    return { data, hasNonPositive }
  }, [convergence])

  const isLog = scale === 'log'

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-700">Biểu đồ hội tụ</h3>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {[
            ['log', 'Thang log'],
            ['linear', 'Tuyến tính'],
          ].map(([key, text]) => (
            <button
              key={key}
              type="button"
              onClick={() => setScale(key)}
              className={`rounded-md px-3 py-1 font-medium transition ${
                scale === key ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-72 flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={288}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 8 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
            <XAxis
              dataKey="t"
              type="number"
              domain={['dataMin', 'dataMax']}
              tick={{ fontSize: 12, fill: '#64748b' }}
              label={{ value: 'Vòng lặp (t)', position: 'insideBottom', offset: -12, fontSize: 12, fill: '#64748b' }}
            />
            <YAxis
              scale={isLog ? 'log' : 'auto'}
              domain={isLog ? ['auto', 'auto'] : [0, 'auto']}
              allowDataOverflow={isLog}
              tickFormatter={(v) => fmt(v, 3)}
              tick={{ fontSize: 12, fill: '#64748b' }}
              width={72}
            />
            <Tooltip
              formatter={(v) => [fmt(v), 'Best fitness']}
              labelFormatter={(t) => `Vòng lặp ${t}`}
              contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey={isLog ? 'logBest' : 'best'}
              name={label}
              stroke="#0284c7"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {isLog && hasNonPositive && (
        <p className="mt-2 text-xs text-amber-600">
          Một số giá trị ≤ 0 (đã đạt tối ưu tuyệt đối) không hiển thị được trên thang log – chuyển sang “Tuyến tính” để xem đầy đủ.
        </p>
      )}
    </div>
  )
}
