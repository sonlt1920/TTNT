import { useMemo, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dinh_dang_so } from '../format.js'

export default function BieuDoHoiTu({ hoi_tu, nhan, mau_duong }) {
  const la_so_sanh =
    Array.isArray(hoi_tu?.tso) &&
    Array.isArray(hoi_tu?.pso) &&
    Array.isArray(hoi_tu?.ga)

  const [thang_do, dat_thang_do] = useState(la_so_sanh ? 'tuyen_tinh' : 'log')

  const { du_lieu, co_gia_tri_khong_duong, co_gia_tri_duong } = useMemo(() => {
    const { vong_lap, gia_tri, tso, pso, ga } = hoi_tu
    let co_khong_duong = false
    let co_duong = false

    if (la_so_sanh) {
      const mang = vong_lap.map((t, i) => {
        const v_tso = tso[i]
        const v_pso = pso[i]
        const v_ga = ga[i]
        for (const v of [v_tso, v_pso, v_ga]) {
          if (v <= 0) co_khong_duong = true
          else co_duong = true
        }
        return {
          t,
          tso: v_tso,
          pso: v_pso,
          ga: v_ga,
          tso_log: v_tso > 0 ? v_tso : null,
          pso_log: v_pso > 0 ? v_pso : null,
          ga_log: v_ga > 0 ? v_ga : null,
        }
      })
      return { du_lieu: mang, co_gia_tri_khong_duong: co_khong_duong, co_gia_tri_duong: co_duong }
    }

    const mang = vong_lap.map((t, i) => {
      const f = gia_tri[i]
      if (f <= 0) co_khong_duong = true
      else co_duong = true
      return { t, f, f_log: f > 0 ? f : null }
    })
    return { du_lieu: mang, co_gia_tri_khong_duong: co_khong_duong, co_gia_tri_duong: co_duong }
  }, [hoi_tu, la_so_sanh])

  const dung_log = thang_do === 'log' && co_gia_tri_duong

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">
          {la_so_sanh ? 'Biểu đồ hội tụ của TSO, PSO và GA' : 'Biểu đồ hội tụ tối ưu f(X*)'}
        </h3>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-sm">
          {[
            ['tuyen_tinh', 'Tuyến tính'],
            ['log', 'Thang lôgarit'],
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

      <div className={la_so_sanh ? 'h-96 w-full' : 'h-72 w-full sm:h-80'}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={du_lieu} margin={{ top: 12, right: 24, bottom: 28, left: 20 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
            <XAxis
              dataKey="t"
              type="number"
              domain={['dataMin', 'dataMax']}
              tick={{ fontSize: 13, fill: '#334155', fontFamily: 'Times New Roman, Times, serif' }}
              label={{
                value: 'Số vòng lặp (Iterations)',
                position: 'insideBottom',
                offset: -16,
                fontSize: 14,
                fill: '#1e293b',
                fontFamily: 'Times New Roman, Times, serif',
              }}
            />
            <YAxis
              scale={dung_log ? 'log' : 'auto'}
              domain={dung_log ? ['auto', 'auto'] : [0, 'auto']}
              allowDataOverflow={dung_log}
              tickFormatter={(v) => dinh_dang_so(v, 3)}
              tick={{ fontSize: 13, fill: '#334155', fontFamily: 'Times New Roman, Times, serif' }}
              width={78}
              label={{
                value: 'Giá trị hàm mục tiêu (Fitness)',
                angle: -90,
                position: 'insideLeft',
                offset: -8,
                style: { textAnchor: 'middle', fontSize: 14, fill: '#1e293b', fontFamily: 'Times New Roman, Times, serif' },
              }}
            />
            <Tooltip
              formatter={(v, ten) => [dinh_dang_so(v), ten]}
              labelFormatter={(t) => `Vòng lặp t = ${t}`}
              contentStyle={{
                borderRadius: 6,
                borderColor: '#cbd5e1',
                fontSize: 13,
                fontFamily: 'Times New Roman, Times, serif',
              }}
            />
            {la_so_sanh && (
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ fontFamily: 'Times New Roman, Times, serif', fontSize: 14, paddingBottom: 8 }}
              />
            )}
            {la_so_sanh ? (
              <>
                <Line
                  type="monotone"
                  dataKey={dung_log ? 'tso_log' : 'tso'}
                  name="TSO"
                  stroke="#1f77b4"
                  strokeWidth={2.2}
                  dot={du_lieu.length <= 1 ? { r: 4 } : false}
                  isAnimationActive={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey={dung_log ? 'pso_log' : 'pso'}
                  name="PSO"
                  stroke="#ff7f0e"
                  strokeWidth={2.2}
                  dot={du_lieu.length <= 1 ? { r: 4 } : false}
                  isAnimationActive={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey={dung_log ? 'ga_log' : 'ga'}
                  name="GA"
                  stroke="#2ca02c"
                  strokeWidth={2.2}
                  dot={du_lieu.length <= 1 ? { r: 4 } : false}
                  isAnimationActive={false}
                  connectNulls={false}
                />
              </>
            ) : (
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
            )}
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
