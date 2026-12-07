const TRUONG_CHUNG = [
  { khoa: 'D', nhan: 'Số chiều (D)', goi_y: 'Số nguyên dương (VD: 2, 10, 30)', buoc: 1, min: 1, max: 1000 },
  { khoa: 'can_duoi', nhan: 'Cận dưới (lb)', goi_y: 'Giới hạn dưới mỗi biến', buoc: 'any' },
  { khoa: 'can_tren', nhan: 'Cận trên (ub)', goi_y: 'Giới hạn trên mỗi biến', buoc: 'any' },
  { khoa: 'N', nhan: 'Quần thể (N)', goi_y: 'Số cá thể trong quần thể', buoc: 1, min: 2, max: 2000 },
  { khoa: 'T', nhan: 'Số vòng lặp (T)', goi_y: 'Số thế hệ tối đa', buoc: 1, min: 1, max: 20000 },
]

const TRUONG_TSO = [
  { khoa: 'a', nhan: 'Hệ số (a)', goi_y: 'Số thực thuộc [0, 1]', buoc: 'any', min: 0, max: 1 },
  { khoa: 'z', nhan: 'Xác suất tái khởi tạo (z)', goi_y: 'Số thực thuộc [0, 1]', buoc: 'any', min: 0, max: 1 },
  { khoa: 'hat_giong', nhan: 'Hạt giống ngẫu nhiên (tuỳ chọn)', goi_y: 'Bỏ trống để chạy ngẫu nhiên', buoc: 1, min: 0, bat_buoc: false },
]

const TRUONG_CLONALG = [
  { khoa: 'n', nhan: 'Số kháng thể chọn lọc (n)', goi_y: 'Số nguyên trong [1, N]', buoc: 1, min: 1, max: 2000 },
  { khoa: 'beta', nhan: 'Hệ số nhân bản (β)', goi_y: 'Số thực trong [0.1, 10]', buoc: 'any', min: 0.1, max: 10 },
  { khoa: 'rho', nhan: 'Hệ số đột biến (ρ)', goi_y: 'Số thực trong [0.1, 10]', buoc: 'any', min: 0.1, max: 10 },
  { khoa: 'd', nhan: 'Số cá thể thay thế (d)', goi_y: 'Số nguyên trong [0, N - 1]', buoc: 1, min: 0, max: 1999 },
  { khoa: 'hat_giong', nhan: 'Hạt giống ngẫu nhiên (tuỳ chọn)', goi_y: 'Bỏ trống để chạy ngẫu nhiên', buoc: 1, min: 0, bat_buoc: false },
]

export default function BieuMauThamSo({
  thuat_toan,
  danh_sach_ham,
  tham_so,
  dat_tham_so,
  dang_chay,
  khi_chay,
  khi_huy,
  khi_xoa_trang,
}) {
  const la_clonalg = thuat_toan === 'clonalg'
  const danh_sach_truong = [...TRUONG_CHUNG, ...(la_clonalg ? TRUONG_CLONALG : TRUONG_TSO)]

  const cap_nhat = (khoa) => (e) => dat_tham_so((cu) => ({ ...cu, [khoa]: e.target.value }))

  function gui_bieu_mau(e) {
    e.preventDefault()
    if (!dang_chay) khi_chay()
  }

  return (
    <form onSubmit={gui_bieu_mau} className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`grid size-7 place-items-center rounded-lg text-sm font-bold ${
              la_clonalg ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'
            }`}
          >
            1
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tham số đầu vào — {la_clonalg ? 'CLONALG' : 'Tuna Swarm (TSO)'}
            </h2>
          </div>
        </div>
        <span className="text-xs text-slate-400">Nhập trực tiếp toàn bộ tham số cần chạy</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Hàm mục tiêu f(x)</span>
          <select
            value={tham_so.ham_muc_tieu}
            onChange={cap_nhat('ham_muc_tieu')}
            disabled={dang_chay}
            required
            className="field-input"
          >
            <option value="">-- Chọn hàm mục tiêu --</option>
            {danh_sach_ham.map((h) => (
              <option key={h.ma} value={h.ma}>
                {h.ten}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-slate-400">Chọn bài toán kiểm chuẩn</span>
        </label>

        {danh_sach_truong.map((tr) => {
          const min_hien_tai = tr.khoa === 'D' && tham_so.ham_muc_tieu === 'rosenbrock' ? 2 : tr.min
          const so_N = Number(tham_so.N)
          const max_hien_tai =
            tr.khoa === 'n' && so_N >= 2
              ? so_N
              : tr.khoa === 'd' && so_N >= 2
                ? so_N - 1
                : tr.max
          return (
            <label key={tr.khoa} className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">{tr.nhan}</span>
              <input
                type="number"
                inputMode="decimal"
                value={tham_so[tr.khoa]}
                onChange={cap_nhat(tr.khoa)}
                step={tr.buoc}
                min={min_hien_tai}
                max={max_hien_tai}
                placeholder="Nhập giá trị..."
                required={tr.bat_buoc !== false}
                disabled={dang_chay}
                className="field-input font-mono"
              />
              <span className="mt-1 block text-xs text-slate-400">{tr.goi_y}</span>
            </label>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={dang_chay}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed ${
            la_clonalg
              ? 'bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-500/40 disabled:bg-violet-400'
              : 'bg-sky-600 hover:bg-sky-700 focus-visible:ring-sky-500/40 disabled:bg-sky-400'
          }`}
        >
          {dang_chay ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.34-5.89a1.5 1.5 0 0 0 0-2.54L6.3 2.84Z" />
            </svg>
          )}
          {dang_chay ? 'Đang chạy…' : `Chạy ${la_clonalg ? 'CLONALG' : 'Tuna Swarm'}`}
        </button>

        {dang_chay ? (
          <button
            type="button"
            onClick={khi_huy}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Huỷ
          </button>
        ) : (
          <button
            type="button"
            onClick={khi_xoa_trang}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Xoá trắng
          </button>
        )}

        <span className="text-xs text-slate-400">Kết quả sẽ hiển thị ngay bên dưới sau khi chạy.</span>
      </div>
    </form>
  )
}
