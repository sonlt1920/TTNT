import { useEffect, useRef, useState } from 'react'
import BieuDoHoiTu from './ConvergenceChart.jsx'
import { dinh_dang_so, dinh_dang_thoi_gian } from '../format.js'

export default function KhungKetQua({ ket_qua, dang_chay, loi, thuat_toan, tieu_de }) {
  const la_clonalg = (ket_qua?.thuat_toan ?? thuat_toan) === 'clonalg'
  const la_bieu_do_so_sanh =
    ket_qua &&
    Array.isArray(ket_qua.hoi_tu?.tso) &&
    Array.isArray(ket_qua.hoi_tu?.pso) &&
    Array.isArray(ket_qua.hoi_tu?.ga)
  const mau_duong = la_clonalg ? '#1e3a8a' : '#1f77b4'

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-lg font-bold text-slate-900">{tieu_de || 'Kết quả tối ưu'}</h2>
        {ket_qua && (
          <span className="text-sm text-slate-500">
            {ket_qua.ten_ngan} — {ket_qua.ten_ham} · {new Date(ket_qua.thoi_diem).toLocaleTimeString('vi-VN')}
          </span>
        )}
      </div>

      {loi && (
        <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p className="font-bold">{loi.thong_bao}</p>
          {loi.chi_tiet.length > 0 && (
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {loi.chi_tiet.map((dong) => (
                <li key={dong}>{dong}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {dang_chay && !ket_qua && <TrangThaiDangChay />}
      {!dang_chay && !ket_qua && !loi && <TrangThaiTrong />}

      {ket_qua && la_bieu_do_so_sanh && (
        <div className={`space-y-4 transition-opacity ${dang_chay ? 'pointer-events-none opacity-50' : ''}`}>
          <div className="rounded-lg border border-slate-200 p-4 sm:p-5">
            <BieuDoHoiTu
              hoi_tu={ket_qua.hoi_tu}
              nhan={`${ket_qua.ten_ngan} (${ket_qua.ten_ham})`}
              mau_duong={mau_duong}
            />
          </div>
          <TomTatThamSo tham_so={ket_qua.tham_so} />
        </div>
      )}

      {ket_qua && !la_bieu_do_so_sanh && (
        <div className={`space-y-6 transition-opacity ${dang_chay ? 'pointer-events-none opacity-50' : ''}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <OThongSo nhan="Giá trị tối ưu f(X*)" gia_tri={dinh_dang_so(ket_qua.f_tot_nhat)} noi_bat />
            <OThongSo
              nhan="Thuật toán & Hàm"
              gia_tri={`${ket_qua.ten_ngan} — ${ket_qua.ten_ham}`}
              phu={`D = ${ket_qua.tham_so.D}, [${ket_qua.tham_so.can_duoi}, ${ket_qua.tham_so.can_tren}]`}
            />
            <OThongSo
              nhan="Thời gian thực thi"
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
            <div className="rounded-lg border border-slate-200 p-4 lg:col-span-2">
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
          ...(tham_so.so_lan ? [['số lần', tham_so.so_lan]] : []),
        ]),
    ...(tham_so.hat_giong !== null && tham_so.hat_giong !== undefined ? [['seed', tham_so.hat_giong]] : []),
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
      <span className="font-semibold text-slate-700">Tham số:</span>
      {cac_muc.map(([k, v]) => (
        <span key={k} className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-800">
          {k} = {v}
        </span>
      ))}
    </div>
  )
}

function OThongSo({ nhan, gia_tri, phu, noi_bat }) {
  return (
    <div className={`rounded-lg border p-4 ${noi_bat ? 'border-slate-800 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50/70'}`}>
      <p className={`text-xs font-semibold tracking-wide uppercase ${noi_bat ? 'text-slate-300' : 'text-slate-500'}`}>
        {nhan}
      </p>
      <p className={`mt-1 truncate text-xl font-bold ${noi_bat ? 'text-white' : 'text-slate-900'}`} title={gia_tri}>
        {gia_tri}
      </p>
      {phu && <p className={`mt-0.5 text-xs ${noi_bat ? 'text-slate-300' : 'text-slate-500'}`}>{phu}</p>}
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
    <div className="flex max-h-[26rem] flex-col rounded-lg border border-slate-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-800">
          Nghiệm tối ưu X* <span className="font-normal text-slate-500">(D = {X.length})</span>
        </h3>
        <button
          type="button"
          onClick={sao_chep}
          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {da_sao_chep ? 'Đã sao chép' : 'Sao chép'}
        </button>
      </div>
      <div className="-mx-1 flex-1 overflow-y-auto px-1">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
            <tr>
              <th className="py-1 font-semibold">Biến</th>
              <th className="py-1 text-right font-semibold">Giá trị</th>
            </tr>
          </thead>
          <tbody>
            {X.map((v, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="py-1 text-slate-600">x[{i + 1}]</td>
                <td className="py-1 text-right text-slate-900">{dinh_dang_so(v)}</td>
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
    <div className="grid place-items-center rounded-lg border border-dashed border-slate-300 py-14 text-center">
      <p className="text-base font-semibold text-slate-700">Chưa có kết quả</p>
      <p className="mt-1 text-sm text-slate-500">Nhập tham số ở biểu mẫu trên và chọn nút chạy thuật toán.</p>
    </div>
  )
}

function TrangThaiDangChay() {
  return (
    <div className="grid place-items-center rounded-lg border border-slate-200 bg-slate-50 py-14 text-center">
      <span className="size-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-900" />
      <p className="mt-3 text-base font-semibold text-slate-800">Đang thực thi thuật toán…</p>
    </div>
  )
}
