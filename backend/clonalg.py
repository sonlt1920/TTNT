import numpy as np


def tao_quan_the(N, D, can_duoi, can_tren, bo_sinh):
    return bo_sinh.uniform(can_duoi, can_tren, size=(N, D))


def chon_loc_khang_the(X, gia_tri, n):
    thu_tu = np.argsort(gia_tri)
    X_xep = X[thu_tu]
    f_xep = gia_tri[thu_tu]
    return X_xep, f_xep, X_xep[:n], f_xep[:n]


def nhan_ban_khang_the(X_chon, f_chon, N, beta):
    n = len(X_chon)
    thu_hang = np.arange(1, n + 1, dtype=float)
    so_ban_sao = np.maximum(1, np.round(beta * N / thu_hang).astype(int))
    so_ban_sao = np.minimum(so_ban_sao, 200)
    X_ban_sao = np.repeat(X_chon, so_ban_sao, axis=0)
    f_ban_sao = np.repeat(f_chon, so_ban_sao)
    moc_ban_sao = np.cumsum(so_ban_sao)
    return X_ban_sao, f_ban_sao, moc_ban_sao


def sieu_dot_bien(X_ban_sao, f_ban_sao, rho, can_duoi, can_tren, bo_sinh):
    f_min = float(np.min(f_ban_sao))
    f_max = float(np.max(f_ban_sao))
    if f_max > f_min:
        muc_chuan = (f_max - f_ban_sao) / (f_max - f_min)
    else:
        muc_chuan = np.ones_like(f_ban_sao)

    ti_le_dot_bien = np.exp(-rho * muc_chuan)[:, None]
    khoang = can_tren - can_duoi
    nhieu = bo_sinh.normal(0.0, 1.0, size=X_ban_sao.shape) * ti_le_dot_bien * khoang * 0.15
    return np.clip(X_ban_sao + nhieu, can_duoi, can_tren)


class ChonLocDongVoTinh:
    def __init__(self, f, D, can_duoi, can_tren, N, T, n, beta, rho, d, hat_giong):
        self.f = f
        self.D = D
        self.can_duoi = np.full(D, can_duoi, dtype=float) if np.isscalar(can_duoi) else np.asarray(can_duoi, dtype=float)
        self.can_tren = np.full(D, can_tren, dtype=float) if np.isscalar(can_tren) else np.asarray(can_tren, dtype=float)
        self.N = N
        self.T = T
        self.n = min(max(1, n), N)
        self.beta = beta
        self.rho = rho
        self.d = min(max(0, d), max(0, N - 1))
        self.hat_giong = hat_giong

    def toi_uu(self):
        bo_sinh = np.random.default_rng(self.hat_giong)
        X = tao_quan_the(self.N, self.D, self.can_duoi, self.can_tren, bo_sinh)
        gia_tri = np.asarray(self.f(X), dtype=float)
        so_danh_gia = self.N

        chi_so_dau = int(np.argmin(gia_tri))
        X_tot_nhat = X[chi_so_dau].copy()
        f_tot_nhat = float(gia_tri[chi_so_dau])
        duong_hoi_tu = np.empty(self.T, dtype=float)

        for t in range(self.T):
            X, gia_tri, X_chon, f_chon = chon_loc_khang_the(X, gia_tri, self.n)

            X_ban_sao, f_ban_sao, moc_ban_sao = nhan_ban_khang_the(X_chon, f_chon, self.N, self.beta)
            X_dot_bien = sieu_dot_bien(X_ban_sao, f_ban_sao, self.rho, self.can_duoi, self.can_tren, bo_sinh)
            f_dot_bien = np.asarray(self.f(X_dot_bien), dtype=float)
            so_danh_gia += len(X_dot_bien)

            bat_dau = 0
            for i, ket_thuc in enumerate(moc_ban_sao):
                nhom_f = f_dot_bien[bat_dau:ket_thuc]
                chi_so_nhom = int(np.argmin(nhom_f))
                if nhom_f[chi_so_nhom] < gia_tri[i]:
                    X[i] = X_dot_bien[bat_dau + chi_so_nhom]
                    gia_tri[i] = nhom_f[chi_so_nhom]
                bat_dau = ket_thuc

            if self.d > 0:
                thu_tu_moi = np.argsort(gia_tri)
                X = X[thu_tu_moi]
                gia_tri = gia_tri[thu_tu_moi]
                X[-self.d :] = tao_quan_the(self.d, self.D, self.can_duoi, self.can_tren, bo_sinh)
                gia_tri[-self.d :] = np.asarray(self.f(X[-self.d :]), dtype=float)
                so_danh_gia += self.d

            chi_so_tot = int(np.argmin(gia_tri))
            if gia_tri[chi_so_tot] < f_tot_nhat:
                f_tot_nhat = float(gia_tri[chi_so_tot])
                X_tot_nhat = X[chi_so_tot].copy()

            duong_hoi_tu[t] = f_tot_nhat

        return X_tot_nhat, f_tot_nhat, duong_hoi_tu, so_danh_gia
