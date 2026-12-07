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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            Lịch sử kết quả đã chạy ({danh_sach_loc.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-sm">
              {[
                ['tat_ca', 'Tất cả'],
                ['tso', 'TSO'],
                ['clonalg', 'CLONALG'],
              ].map(([khoa, nhan]) => (
                <button
                  key={khoa}
                  type="button"
                  onClick={() => dat_bo_loc(khoa)}
                  className={`rounded-md px-3 py-1 font-semibold transition ${
                    bo_loc === khoa ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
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
                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
              >
                Xoá tất cả
              </button>
            )}
          </div>
        </div>

        {danh_sach_loc.length === 0 ? (
          <div className="grid place-items-center rounded-lg border border-dashed border-slate-300 py-14 text-center">
            <p className="text-base font-semibold text-slate-700">Chưa có kết quả nào được lưu</p>
            <p className="mt-1 text-sm text-slate-500">Chuyển sang tab Tuna Swarm (TSO) hoặc CLONALG để thực hiện chạy thử.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  {['Thời điểm', 'Thuật toán', 'Hàm f(x)', 'D', 'N', 'T', 'f(X*)', 'Thời gian', ''].map((cot) => (
                    <th key={cot} className="px-4 py-2.5 whitespace-nowrap">
                      {cot}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {danh_sach_loc.map((muc) => {
                  const dang_chon = ket_qua_dang_xem?.ma === muc.ma
                  return (
                    <tr
                      key={muc.ma}
                      onClick={() => khi_chon(muc.ma)}
                      className={`cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 ${
                        dang_chon ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                        {new Date(muc.thoi_diem).toLocaleTimeString('vi-VN')}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{muc.ten_ngan}</td>
                      <td className="px-4 py-2.5 text-slate-800">{muc.ten_ham}</td>
                      <td className="px-4 py-2.5">{muc.tham_so.D}</td>
                      <td className="px-4 py-2.5">{muc.tham_so.N}</td>
                      <td className="px-4 py-2.5">{muc.tham_so.T}</td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">{dinh_dang_so(muc.f_tot_nhat)}</td>
                      <td className="px-4 py-2.5 text-slate-600">{dinh_dang_thoi_gian(muc.thoi_gian_ms)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            khi_xoa_muc(muc.ma)
                          }}
                          className="rounded px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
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
