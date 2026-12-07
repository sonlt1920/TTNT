import numpy as np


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
        khoang = self.can_tren - self.can_duoi

        X = bo_sinh.random((self.N, self.D)) * khoang + self.can_duoi
        gia_tri = self.f(X)
        so_danh_gia = self.N

        chi_so_tot = int(np.argmin(gia_tri))
        X_tot_nhat = X[chi_so_tot].copy()
        f_tot_nhat = float(gia_tri[chi_so_tot])
        duong_hoi_tu = np.empty(self.T, dtype=float)

        thu_hang = np.arange(1, self.n + 1, dtype=float)
        so_ban_sao = np.maximum(1, np.round(self.beta * self.N / thu_hang).astype(int))
        so_ban_sao = np.minimum(so_ban_sao, 200)
        moc_ban_sao = np.cumsum(so_ban_sao)

        for t in range(1, self.T + 1):
            thu_tu = np.argsort(gia_tri)
            X = X[thu_tu]
            gia_tri = gia_tri[thu_tu]

            X_chon = X[: self.n]
            f_chon = gia_tri[: self.n]

            f_min = f_chon[0]
            f_max = f_chon[-1]
            if f_max > f_min:
                ai_luc = (f_max - f_chon) / (f_max - f_min)
            else:
                ai_luc = np.ones(self.n, dtype=float)

            ban_sao = np.repeat(X_chon, so_ban_sao, axis=0)
            ai_luc_ban_sao = np.repeat(ai_luc, so_ban_sao)

            giam_dan = (1.0 - t / (self.T + 1.0)) ** 2
            ti_le_dot_bien = np.exp(-self.rho * ai_luc_ban_sao)[:, None]
            nhieu = bo_sinh.normal(0.0, 1.0, size=ban_sao.shape) * ti_le_dot_bien * giam_dan * khoang * 0.25
            ban_sao_dot_bien = np.clip(ban_sao + nhieu, self.can_duoi, self.can_tren)

            f_dot_bien = self.f(ban_sao_dot_bien)
            so_danh_gia += len(ban_sao_dot_bien)

            bat_dau = 0
            for i, ket_thuc in enumerate(moc_ban_sao):
                nhom_f = f_dot_bien[bat_dau:ket_thuc]
                chi_so_nhom = int(np.argmin(nhom_f))
                if nhom_f[chi_so_nhom] < gia_tri[i]:
                    X[i] = ban_sao_dot_bien[bat_dau + chi_so_nhom]
                    gia_tri[i] = nhom_f[chi_so_nhom]
                bat_dau = ket_thuc

            if self.d > 0:
                thu_tu_moi = np.argsort(gia_tri)
                X = X[thu_tu_moi]
                gia_tri = gia_tri[thu_tu_moi]
                X[-self.d :] = bo_sinh.random((self.d, self.D)) * khoang + self.can_duoi
                gia_tri[-self.d :] = self.f(X[-self.d :])
                so_danh_gia += self.d

            chi_so_vong = int(np.argmin(gia_tri))
            if gia_tri[chi_so_vong] < f_tot_nhat:
                f_tot_nhat = float(gia_tri[chi_so_vong])
                X_tot_nhat = X[chi_so_vong].copy()

            duong_hoi_tu[t - 1] = f_tot_nhat

        return X_tot_nhat, f_tot_nhat, duong_hoi_tu, so_danh_gia
