import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dinh_dang_so } from '../format.js'

export default function BieuDoHoiTu({ hoi_tu, nhan, mau_duong }) {
  const [thang_do, dat_thang_do] = useState('log')

  const { du_lieu, co_gia_tri_khong_duong, co_gia_tri_duong } = useMemo(() => {
    const { vong_lap, gia_tri } = hoi_tu
    let co_khong_duong = false
    let co_duong = false
    const mang = vong_lap.map((t, i) => {
      const f = gia_tri[i]
      if (f <= 0) co_khong_duong = true
      else co_duong = true
      return { t, f, f_log: f > 0 ? f : null }
    })
    return { du_lieu: mang, co_gia_tri_khong_duong: co_khong_duong, co_gia_tri_duong: co_duong }
  }, [hoi_tu])

  const dung_log = thang_do === 'log' && co_gia_tri_duong

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-700">Biểu đồ hội tụ f(X*)</h3>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {[
            ['log', 'Thang lôgarit'],
            ['tuyen_tinh', 'Tuyến tính'],
          ].map(([khoa, chu]) => (
            <button
              key={khoa}
              type="button"
              onClick={() => dat_thang_do(khoa)}
              disabled={khoa === 'log' && !co_gia_tri_duong}
              className={`rounded-md px-3 py-1 font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                (khoa === 'log' ? dung_log : !dung_log)
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {chu}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={du_lieu} margin={{ top: 8, right: 16, bottom: 20, left: 8 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
            <XAxis
              dataKey="t"
              type="number"
              domain={['dataMin', 'dataMax']}
              tick={{ fontSize: 12, fill: '#64748b' }}
              label={{ value: 'Vòng lặp (t)', position: 'insideBottom', offset: -12, fontSize: 12, fill: '#64748b' }}
            />
            <YAxis
              scale={dung_log ? 'log' : 'auto'}
              domain={dung_log ? ['auto', 'auto'] : [0, 'auto']}
              allowDataOverflow={dung_log}
              tickFormatter={(v) => dinh_dang_so(v, 3)}
              tick={{ fontSize: 12, fill: '#64748b' }}
              width={72}
            />
            <Tooltip
              formatter={(v) => [dinh_dang_so(v), 'f(X*)']}
              labelFormatter={(t) => `Vòng lặp t = ${t}`}
              contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey={dung_log ? 'f_log' : 'f'}
              name={nhan}
              stroke={mau_duong || '#0284c7'}
              strokeWidth={2.5}
              dot={du_lieu.length <= 1 ? { r: 4 } : false}
              isAnimationActive={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {thang_do === 'log' && co_gia_tri_khong_duong && (
        <p className="mt-2 text-xs text-amber-600">
          {co_gia_tri_duong
            ? 'Một số giá trị f ≤ 0 không hiển thị được trên thang lôgarit — chuyển sang “Tuyến tính” để xem đầy đủ.'
            : 'Tất cả giá trị đều f ≤ 0 nên biểu đồ tự động hiển thị theo thang “Tuyến tính”.'}
        </p>
      )}
    </div>
  )
}
