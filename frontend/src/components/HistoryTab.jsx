import { useState } from 'react'
import KhungKetQua from './ResultPanel.jsx'
import { dinh_dang_so, dinh_dang_thoi_gian } from '../format.js'

export default function TabLichSu({ lich_su, ma_dang_xem, khi_chon, khi_xoa_muc, khi_xoa_tat_ca }) {
  const [bo_loc, dat_bo_loc] = useState('tat_ca')

  const danh_sach_loc =
    bo_loc === 'tat_ca' ? lich_su : lich_su.filter((muc) => muc.thuat_toan === bo_loc)

  const ket_qua_dang_xem =
    danh_sach_loc.find((muc) => muc.ma === ma_dang_xem) ?? danh_sach_loc[0] ?? null

  return (
    <div className="space-y-6">
      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Lịch sử kết quả đã chạy ({danh_sach_loc.length})
            </h2>
            <p className="text-xs text-slate-400">Chọn một dòng bất kỳ để xem lại biểu đồ và nghiệm X* bên dưới</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {[
                ['tat_ca', 'Tất cả'],
                ['tso', 'TSO'],
                ['clonalg', 'CLONALG'],
              ].map(([khoa, nhan]) => (
                <button
                  key={khoa}
                  type="button"
                  onClick={() => dat_bo_loc(khoa)}
                  className={`rounded-md px-3 py-1 font-medium transition ${
                    bo_loc === khoa ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {nhan}
                </button>
              ))}
            </div>

            {lich_su.length > 0 && (
              <button
                type="button"
                onClick={khi_xoa_tat_ca}
                className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
              >
                Xoá tất cả
              </button>
            )}
          </div>
        </div>

        {danh_sach_loc.length === 0 ? (
          <div className="grid place-items-center rounded-xl border-2 border-dashed border-slate-200 py-14 text-center">
            <div className="text-3xl">🗂️</div>
            <p className="mt-2 font-medium text-slate-700">Chưa có kết quả nào được lưu</p>
            <p className="mt-1 text-sm text-slate-400">Hãy chuyển sang tab TSO hoặc CLONALG để chạy thuật toán.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  {['Thời điểm', 'Thuật toán', 'Hàm f(x)', 'D', 'N', 'T', 'f(X*)', 'Thời gian', ''].map((cot) => (
                    <th key={cot} className="px-4 py-2.5 font-medium whitespace-nowrap">
                      {cot}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {danh_sach_loc.map((muc) => {
                  const dang_chon = ket_qua_dang_xem?.ma === muc.ma
                  const la_clonalg = muc.thuat_toan === 'clonalg'
                  return (
                    <tr
                      key={muc.ma}
                      onClick={() => khi_chon(muc.ma)}
                      className={`cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 ${
                        dang_chon ? (la_clonalg ? 'bg-violet-50/70' : 'bg-sky-50/70') : ''
                      }`}
                    >
                      <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                        {new Date(muc.thoi_diem).toLocaleTimeString('vi-VN')}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            la_clonalg ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {muc.ten_ngan}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{muc.ten_ham}</td>
                      <td className="px-4 py-2.5 font-mono">{muc.tham_so.D}</td>
                      <td className="px-4 py-2.5 font-mono">{muc.tham_so.N}</td>
                      <td className="px-4 py-2.5 font-mono">{muc.tham_so.T}</td>
                      <td className={`px-4 py-2.5 font-mono font-semibold ${la_clonalg ? 'text-violet-700' : 'text-sky-700'}`}>
                        {dinh_dang_so(muc.f_tot_nhat)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{dinh_dang_thoi_gian(muc.thoi_gian_ms)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            khi_xoa_muc(muc.ma)
                          }}
                          className="rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Xoá kết quả này"
                        >
                          Xoá
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {ket_qua_dang_xem && (
        <KhungKetQua
          ket_qua={ket_qua_dang_xem}
          dang_chay={false}
          loi={null}
          thuat_toan={ket_qua_dang_xem.thuat_toan}
          tieu_de="Chi tiết kết quả đã chọn"
        />
      )}
    </div>
  )
}
