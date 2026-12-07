import { useEffect, useRef, useState } from 'react'
import BieuDoHoiTu from './ConvergenceChart.jsx'
import { dinh_dang_so, dinh_dang_thoi_gian } from '../format.js'

export default function KhungKetQua({ ket_qua, dang_chay, loi, thuat_toan, tieu_de }) {
  const la_clonalg = (ket_qua?.thuat_toan ?? thuat_toan) === 'clonalg'
  const mau_duong = la_clonalg ? '#7c3aed' : '#0284c7'

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span
          className={`grid size-7 place-items-center rounded-lg text-sm font-bold ${
            la_clonalg ? 'bg-violet-100 text-violet-700' : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          2
        </span>
        <h2 className="text-base font-semibold text-slate-900">{tieu_de || 'Kết quả tối ưu'}</h2>
        {ket_qua && (
          <span className="ml-auto flex items-center gap-2 text-xs text-slate-400">
            <span
              className={`rounded-full px-2.5 py-0.5 font-semibold ${
                ket_qua.thuat_toan === 'clonalg'
                  ? 'bg-violet-50 text-violet-700'
                  : 'bg-sky-50 text-sky-700'
              }`}
            >
              {ket_qua.ten_ngan}
            </span>
            <span>Chạy lúc {new Date(ket_qua.thoi_diem).toLocaleTimeString('vi-VN')}</span>
          </span>
        )}
      </div>

      {loi && (
        <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <p className="font-semibold">{loi.thong_bao}</p>
          {loi.chi_tiet.length > 0 && (
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {loi.chi_tiet.map((dong) => (
                <li key={dong}>{dong}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {dang_chay && !ket_qua && <TrangThaiDangChay thuat_toan={thuat_toan} />}
      {!dang_chay && !ket_qua && !loi && <TrangThaiTrong />}

      {ket_qua && (
        <div className={`space-y-6 transition-opacity ${dang_chay ? 'pointer-events-none opacity-50' : ''}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <OThongSo nhan="Giá trị tối ưu f(X*)" gia_tri={dinh_dang_so(ket_qua.f_tot_nhat)} noi_bat la_clonalg={la_clonalg} />
            <OThongSo
              nhan="Thuật toán & Hàm"
              gia_tri={`${ket_qua.ten_ngan} — ${ket_qua.ten_ham}`}
              phu={`D = ${ket_qua.tham_so.D}, [${ket_qua.tham_so.can_duoi}, ${ket_qua.tham_so.can_tren}]`}
            />
            <OThongSo
              nhan="Thời gian chạy"
              gia_tri={dinh_dang_thoi_gian(ket_qua.thoi_gian_ms)}
              phu={`T = ${ket_qua.so_vong_lap.toLocaleString('vi-VN')} vòng lặp`}
            />
            <OThongSo
              nhan="Số lần đánh giá f(x)"
              gia_tri={ket_qua.so_danh_gia.toLocaleString('vi-VN')}
              phu={`N = ${ket_qua.tham_so.N}`}
            />
          </div>

          <TomTatThamSo tham_so={ket_qua.tham_so} />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4 lg:col-span-2">
              <BieuDoHoiTu
                hoi_tu={ket_qua.hoi_tu}
                nhan={`${ket_qua.ten_ngan} (${ket_qua.ten_ham})`}
                mau_duong={mau_duong}
              />
            </div>
            <DanhSachNghiem X={ket_qua.X_tot_nhat} />
          </div>
        </div>
      )}
    </section>
  )
}

function TomTatThamSo({ tham_so }) {
  const cac_muc = [
    ['D', tham_so.D],
    ['lb', tham_so.can_duoi],
    ['ub', tham_so.can_tren],
    ['N', tham_so.N],
    ['T', tham_so.T],
    ...(tham_so.thuat_toan === 'clonalg'
      ? [
          ['n', tham_so.n],
          ['β', tham_so.beta],
          ['ρ', tham_so.rho],
          ['d', tham_so.d],
        ]
      : [
          ['a', tham_so.a],
          ['z', tham_so.z],
        ]),
    ...(tham_so.hat_giong !== null && tham_so.hat_giong !== undefined ? [['seed', tham_so.hat_giong]] : []),
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs">
      <span className="font-semibold text-slate-600">Tham số đã dùng:</span>
      {cac_muc.map(([k, v]) => (
        <span key={k} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700">
          {k} = {v}
        </span>
      ))}
    </div>
  )
}

function OThongSo({ nhan, gia_tri, phu, noi_bat, la_clonalg }) {
  const lop_khung = noi_bat
    ? la_clonalg
      ? 'border-violet-200 bg-violet-50'
      : 'border-sky-200 bg-sky-50'
    : 'border-slate-200 bg-slate-50/60'
  const lop_chu = noi_bat ? (la_clonalg ? 'text-violet-700' : 'text-sky-700') : 'text-slate-900'

  return (
    <div className={`rounded-xl border p-4 ${lop_khung}`}>
      <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{nhan}</p>
      <p className={`mt-1 truncate font-mono text-lg font-semibold ${lop_chu}`} title={gia_tri}>
        {gia_tri}
      </p>
      {phu && <p className="mt-0.5 text-xs text-slate-400">{phu}</p>}
    </div>
  )
}

function DanhSachNghiem({ X }) {
  const [da_sao_chep, dat_da_sao_chep] = useState(false)
  const bo_hen = useRef(null)

  useEffect(() => () => clearTimeout(bo_hen.current), [])

  async function sao_chep() {
    try {
      await navigator.clipboard.writeText(`[${X.join(', ')}]`)
      dat_da_sao_chep(true)
      clearTimeout(bo_hen.current)
      bo_hen.current = setTimeout(() => dat_da_sao_chep(false), 1500)
    } catch {
      dat_da_sao_chep(false)
    }
  }

  return (
    <div className="flex max-h-[26rem] flex-col rounded-xl border border-slate-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">
          Nghiệm tối ưu X* <span className="font-normal text-slate-400">(D = {X.length})</span>
        </h3>
        <button
          type="button"
          onClick={sao_chep}
          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
        >
          {da_sao_chep ? '✓ Đã sao chép' : 'Sao chép'}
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
            {X.map((v, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="py-1 text-slate-500">x[{i + 1}]</td>
                <td className="py-1 text-right text-slate-800">{dinh_dang_so(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TrangThaiTrong() {
  return (
    <div className="grid place-items-center rounded-xl border-2 border-dashed border-slate-200 py-16 text-center">
      <div className="text-4xl">📈</div>
      <p className="mt-3 font-medium text-slate-700">Chưa có kết quả</p>
      <p className="mt-1 text-sm text-slate-400">Hãy nhập đầy đủ các tham số ở trên và bấm chạy thuật toán.</p>
    </div>
  )
}

function TrangThaiDangChay({ thuat_toan }) {
  const la_clonalg = thuat_toan === 'clonalg'
  return (
    <div className="grid place-items-center rounded-xl border border-slate-200 bg-slate-50/60 py-16 text-center">
      <span
        className={`size-9 animate-spin rounded-full border-4 ${
          la_clonalg ? 'border-violet-200 border-t-violet-600' : 'border-sky-200 border-t-sky-600'
        }`}
      />
      <p className="mt-4 font-medium text-slate-700">
        {la_clonalg ? 'Đang nhân bản và đột biến kháng thể…' : 'Bầy cá ngừ đang tìm kiếm tối ưu…'}
      </p>
      <p className="mt-1 text-sm text-slate-400">Máy chủ Python đang tính toán.</p>
    </div>
  )
}
