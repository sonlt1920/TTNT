import { useEffect, useRef, useState } from 'react'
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
    so_lan: '',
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

  const [tham_so_tso, dat_tham_so_tso] = useState(tao_tham_so_tso_trong)
  const [tham_so_clonalg, dat_tham_so_clonalg] = useState(tao_tham_so_clonalg_trong)

  const [dang_chay, dat_dang_chay] = useState(false)
  const [loi, dat_loi] = useState(null)
  const [lich_su, dat_lich_su] = useState(doc_lich_su)
  const [ma_ket_qua_tso, dat_ma_ket_qua_tso] = useState(null)
  const [ma_ket_qua_clonalg, dat_ma_ket_qua_clonalg] = useState(null)
  const [ma_xem_lich_su, dat_ma_xem_lich_su] = useState(null)

  const bo_huy = useRef(null)

  useEffect(() => {
    fetch('/api/ham-muc-tieu')
      .then((phan_hoi) => (phan_hoi.ok ? phan_hoi.json() : Promise.reject(phan_hoi)))
      .then((danh_sach) => {
        if (Array.isArray(danh_sach) && danh_sach.length > 0) {
          dat_danh_sach_ham(danh_sach)
        }
      })
      .catch(() => {})
  }, [])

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
          thong_bao: du_lieu?.loi ?? `Lỗi xử lý (HTTP ${phan_hoi.status}).`,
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
    } catch (e) {
      if (e.name === 'AbortError') {
        dat_loi({ thong_bao: 'Đã huỷ yêu cầu.', chi_tiet: [] })
      } else {
        dat_loi({
          thong_bao: 'Không thể kết nối đến máy chủ tính toán.',
          chi_tiet: ['Vui lòng thử lại sau ít giây.'],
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
    { ma: 'tso', nhan: 'Tuna Swarm (TSO)' },
    { ma: 'clonalg', nhan: 'CLONALG' },
    { ma: 'lich_su', nhan: `Lịch sử kết quả (${lich_su.length})` },
  ]

  return (
    <div className="min-h-screen text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-4 sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sản phẩm của nhóm 4 lớp 75DCTT26
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Thuật toán tối ưu Tuna Swarm Optimization (TSO) và Clonal Selection Algorithm (CLONALG)
          </p>
        </div>

        <nav className="mx-auto max-w-6xl px-4 sm:px-6" aria-label="Menu thuật toán">
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-2">
            {cac_tab.map((tab) => {
              const dang_mo = tab_hien_tai === tab.ma
              return (
                <button
                  key={tab.ma}
                  type="button"
                  onClick={() => {
                    dat_tab_hien_tai(tab.ma)
                    dat_loi(null)
                  }}
                  className={`border-b-2 px-4 py-2.5 text-base font-semibold transition ${
                    dang_mo
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                  }`}
                >
                  {tab.nhan}
                </button>
              )
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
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
