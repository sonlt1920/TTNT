import { useCallback, useEffect, useRef, useState } from 'react'
import BieuMauThamSo from './components/ParamForm.jsx'
import KhungKetQua from './components/ResultPanel.jsx'
import TabLichSu from './components/HistoryTab.jsx'

const KHOA_LUU_LICH_SU = 'lich_su_toi_uu_tso_clonalg'

const DANH_SACH_HAM_DU_PHONG = [
  { ma: 'sphere', ten: 'Sphere' },
  { ma: 'rastrigin', ten: 'Rastrigin' },
  { ma: 'ackley', ten: 'Ackley' },
  { ma: 'rosenbrock', ten: 'Rosenbrock' },
  { ma: 'griewank', ten: 'Griewank' },
]

function tao_tham_so_tso_trong() {
  return {
    ham_muc_tieu: '',
    D: '',
    can_duoi: '',
    can_tren: '',
    N: '',
    T: '',
    a: '',
    z: '',
    hat_giong: '',
  }
}

function tao_tham_so_clonalg_trong() {
  return {
    ham_muc_tieu: '',
    D: '',
    can_duoi: '',
    can_tren: '',
    N: '',
    T: '',
    n: '',
    beta: '',
    rho: '',
    d: '',
    hat_giong: '',
  }
}

function kiem_tra_ban_ghi(muc) {
  return (
    muc &&
    typeof muc === 'object' &&
    typeof muc.ma === 'string' &&
    typeof muc.thuat_toan === 'string' &&
    muc.tham_so &&
    muc.hoi_tu &&
    Array.isArray(muc.hoi_tu.vong_lap) &&
    Array.isArray(muc.hoi_tu.gia_tri) &&
    Array.isArray(muc.X_tot_nhat)
  )
}

function doc_lich_su() {
  try {
    const du_lieu = localStorage.getItem(KHOA_LUU_LICH_SU)
    const mang = du_lieu ? JSON.parse(du_lieu) : []
    return Array.isArray(mang) ? mang.filter(kiem_tra_ban_ghi) : []
  } catch {
    return []
  }
}

export default function App() {
  const [tab_hien_tai, dat_tab_hien_tai] = useState('tso')
  const [danh_sach_ham, dat_danh_sach_ham] = useState(DANH_SACH_HAM_DU_PHONG)
  const [trang_thai_may_chu, dat_trang_thai_may_chu] = useState(null)

  const [tham_so_tso, dat_tham_so_tso] = useState(tao_tham_so_tso_trong)
  const [tham_so_clonalg, dat_tham_so_clonalg] = useState(tao_tham_so_clonalg_trong)

  const [dang_chay, dat_dang_chay] = useState(false)
  const [loi, dat_loi] = useState(null)
  const [lich_su, dat_lich_su] = useState(doc_lich_su)
  const [ma_ket_qua_tso, dat_ma_ket_qua_tso] = useState(null)
  const [ma_ket_qua_clonalg, dat_ma_ket_qua_clonalg] = useState(null)
  const [ma_xem_lich_su, dat_ma_xem_lich_su] = useState(null)

  const bo_huy = useRef(null)

  const kiem_tra_ket_noi = useCallback(() => {
    dat_trang_thai_may_chu(null)
    fetch('/api/ham-muc-tieu')
      .then((phan_hoi) => (phan_hoi.ok ? phan_hoi.json() : Promise.reject(phan_hoi)))
      .then((danh_sach) => {
        if (Array.isArray(danh_sach) && danh_sach.length > 0) {
          dat_danh_sach_ham(danh_sach)
        }
        dat_trang_thai_may_chu(true)
      })
      .catch(() => dat_trang_thai_may_chu(false))
  }, [])

  useEffect(() => {
    kiem_tra_ket_noi()
  }, [kiem_tra_ket_noi])

  useEffect(() => {
    try {
      localStorage.setItem(KHOA_LUU_LICH_SU, JSON.stringify(lich_su))
    } catch {
    }
  }, [lich_su])

  async function chay_thuat_toan(thuat_toan) {
    dat_dang_chay(true)
    dat_loi(null)
    const bo_dieu_khien = new AbortController()
    bo_huy.current = bo_dieu_khien
    const tham_so_gui = thuat_toan === 'clonalg' ? tham_so_clonalg : tham_so_tso

    try {
      const phan_hoi = await fetch('/api/toi-uu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...tham_so_gui, thuat_toan }),
        signal: bo_dieu_khien.signal,
      })
      const du_lieu = await phan_hoi.json().catch(() => null)
      if (!phan_hoi.ok || !du_lieu) {
        dat_loi({
          thong_bao: du_lieu?.loi ?? `Lỗi máy chủ (HTTP ${phan_hoi.status}).`,
          chi_tiet: du_lieu?.chi_tiet ?? [],
        })
        return
      }
      const ban_ghi = {
        ...du_lieu,
        ma: crypto.randomUUID?.() ?? String(Date.now()),
        thoi_diem: new Date().toISOString(),
      }
      dat_lich_su((cu) => [ban_ghi, ...cu].slice(0, 50))
      if (thuat_toan === 'clonalg') dat_ma_ket_qua_clonalg(ban_ghi.ma)
      else dat_ma_ket_qua_tso(ban_ghi.ma)
      dat_ma_xem_lich_su(ban_ghi.ma)
      dat_trang_thai_may_chu(true)
    } catch (e) {
      if (e.name === 'AbortError') {
        dat_loi({ thong_bao: 'Đã huỷ yêu cầu.', chi_tiet: [] })
      } else {
        dat_trang_thai_may_chu(false)
        dat_loi({
          thong_bao: 'Không kết nối được máy chủ Python.',
          chi_tiet: ['Hãy khởi chạy máy chủ bằng file run.bat hoặc .venv\\Scripts\\python.exe backend\\app.py.'],
        })
      }
    } finally {
      dat_dang_chay(false)
      bo_huy.current = null
    }
  }

  function xoa_mot_ket_qua(ma) {
    dat_lich_su((cu) => cu.filter((muc) => muc.ma !== ma))
    if (ma_ket_qua_tso === ma) dat_ma_ket_qua_tso(null)
    if (ma_ket_qua_clonalg === ma) dat_ma_ket_qua_clonalg(null)
    if (ma_xem_lich_su === ma) dat_ma_xem_lich_su(null)
  }

  function xoa_toan_bo_lich_su() {
    dat_lich_su([])
    dat_ma_ket_qua_tso(null)
    dat_ma_ket_qua_clonalg(null)
    dat_ma_xem_lich_su(null)
  }

  const ket_qua_tso = lich_su.find((muc) => muc.ma === ma_ket_qua_tso) ?? null
  const ket_qua_clonalg = lich_su.find((muc) => muc.ma === ma_ket_qua_clonalg) ?? null

  const cac_tab = [
    { ma: 'tso', nhan: '🐟 Tuna Swarm (TSO)' },
    { ma: 'clonalg', nhan: '🧬 CLONALG' },
    { ma: 'lich_su', nhan: `📊 Kết quả đã chạy (${lich_su.length})` },
  ]

  return (
    <div className="min-h-screen text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-violet-600 text-2xl shadow">
              🧬
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                Mô phỏng Thuật toán Tối ưu — TSO &amp; CLONALG
              </h1>
              <p className="text-sm text-slate-500">
                Chọn thuật toán trên thanh menu, nhập tham số và theo dõi kết quả hội tụ ngay bên dưới
              </p>
            </div>
          </div>
          <HuyHieuMayChu trang_thai={trang_thai_may_chu} khi_thu_lai={kiem_tra_ket_noi} />
        </div>

        <nav className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Menu thuật toán">
          <div className="flex flex-wrap gap-1 border-t border-slate-100 pt-2">
            {cac_tab.map((tab) => {
              const dang_mo = tab_hien_tai === tab.ma
              const lop_chon =
                tab.ma === 'clonalg'
                  ? 'border-violet-600 text-violet-700 bg-violet-50/60'
                  : tab.ma === 'lich_su'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/60'
                    : 'border-sky-600 text-sky-700 bg-sky-50/60'
              return (
                <button
                  key={tab.ma}
                  type="button"
                  onClick={() => {
                    dat_tab_hien_tai(tab.ma)
                    dat_loi(null)
                  }}
                  className={`rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    dang_mo
                      ? lop_chon
                      : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {tab.nhan}
                </button>
              )
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {tab_hien_tai === 'tso' && (
          <>
            <BieuMauThamSo
              thuat_toan="tso"
              danh_sach_ham={danh_sach_ham}
              tham_so={tham_so_tso}
              dat_tham_so={dat_tham_so_tso}
              dang_chay={dang_chay}
              khi_chay={() => chay_thuat_toan('tso')}
              khi_huy={() => bo_huy.current?.abort()}
              khi_xoa_trang={() => dat_tham_so_tso(tao_tham_so_tso_trong())}
            />
            <KhungKetQua
              ket_qua={ket_qua_tso}
              dang_chay={dang_chay}
              loi={loi}
              thuat_toan="tso"
              tieu_de="Kết quả Tuna Swarm (TSO)"
            />
          </>
        )}

        {tab_hien_tai === 'clonalg' && (
          <>
            <BieuMauThamSo
              thuat_toan="clonalg"
              danh_sach_ham={danh_sach_ham}
              tham_so={tham_so_clonalg}
              dat_tham_so={dat_tham_so_clonalg}
              dang_chay={dang_chay}
              khi_chay={() => chay_thuat_toan('clonalg')}
              khi_huy={() => bo_huy.current?.abort()}
              khi_xoa_trang={() => dat_tham_so_clonalg(tao_tham_so_clonalg_trong())}
            />
            <KhungKetQua
              ket_qua={ket_qua_clonalg}
              dang_chay={dang_chay}
              loi={loi}
              thuat_toan="clonalg"
              tieu_de="Kết quả CLONALG"
            />
          </>
        )}

        {tab_hien_tai === 'lich_su' && (
          <TabLichSu
            lich_su={lich_su}
            ma_dang_xem={ma_xem_lich_su}
            khi_chon={dat_ma_xem_lich_su}
            khi_xoa_muc={xoa_mot_ket_qua}
            khi_xoa_tat_ca={xoa_toan_bo_lich_su}
          />
        )}
      </main>
    </div>
  )
}

function HuyHieuMayChu({ trang_thai, khi_thu_lai }) {
  const cau_hinh =
    trang_thai === null
      ? ['bg-slate-100 text-slate-600', 'bg-slate-400', 'Đang kiểm tra…']
      : trang_thai
        ? ['bg-emerald-50 text-emerald-700', 'bg-emerald-500', 'Máy chủ Python: đã kết nối']
        : ['bg-rose-50 text-rose-700 hover:bg-rose-100', 'bg-rose-500', 'Mất kết nối — bấm thử lại']

  if (trang_thai === false) {
    return (
      <button
        type="button"
        onClick={khi_thu_lai}
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition ${cau_hinh[0]}`}
      >
        <span className={`size-2 rounded-full ${cau_hinh[1]}`} />
        {cau_hinh[2]}
      </button>
    )
  }

  return (
    <span className={`hidden items-center gap-2 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${cau_hinh[0]}`}>
      <span className={`size-2 rounded-full ${cau_hinh[1]}`} />
      {cau_hinh[2]}
    </span>
  )
}
