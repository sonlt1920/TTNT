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
        <h3 className="text-base font-bold text-slate-800">Biểu đồ hội tụ f(X*)</h3>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-sm">
          {[
            ['log', 'Thang lôgarit'],
            ['tuyen_tinh', 'Tuyến tính'],
          ].map(([khoa, chu]) => (
            <button
              key={khoa}
              type="button"
              onClick={() => dat_thang_do(khoa)}
              disabled={khoa === 'log' && !co_gia_tri_duong}
              className={`rounded-md px-3 py-1 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                (khoa === 'log' ? dung_log : !dung_log)
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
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
              tick={{ fontSize: 13, fill: '#475569', fontFamily: 'Times New Roman, Times, serif' }}
              label={{
                value: 'Vòng lặp (t)',
                position: 'insideBottom',
                offset: -12,
                fontSize: 13,
                fill: '#475569',
                fontFamily: 'Times New Roman, Times, serif',
              }}
            />
            <YAxis
              scale={dung_log ? 'log' : 'auto'}
              domain={dung_log ? ['auto', 'auto'] : [0, 'auto']}
              allowDataOverflow={dung_log}
              tickFormatter={(v) => dinh_dang_so(v, 3)}
              tick={{ fontSize: 13, fill: '#475569', fontFamily: 'Times New Roman, Times, serif' }}
              width={74}
            />
            <Tooltip
              formatter={(v) => [dinh_dang_so(v), 'f(X*)']}
              labelFormatter={(t) => `Vòng lặp t = ${t}`}
              contentStyle={{
                borderRadius: 6,
                borderColor: '#cbd5e1',
                fontSize: 13,
                fontFamily: 'Times New Roman, Times, serif',
              }}
            />
            <Line
              type="monotone"
              dataKey={dung_log ? 'f_log' : 'f'}
              name={nhan}
              stroke={mau_duong || '#0f172a'}
              strokeWidth={2.2}
              dot={du_lieu.length <= 1 ? { r: 4 } : false}
              isAnimationActive={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {thang_do === 'log' && co_gia_tri_khong_duong && (
        <p className="mt-2 text-xs text-amber-700">
          {co_gia_tri_duong
            ? 'Một số giá trị f ≤ 0 không hiển thị được trên thang lôgarit — chuyển sang “Tuyến tính” để xem đầy đủ.'
            : 'Tất cả giá trị đều f ≤ 0 nên biểu đồ tự động hiển thị theo thang “Tuyến tính”.'}
        </p>
      )}
    </div>
  )
}
