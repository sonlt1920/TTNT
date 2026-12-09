import numpy as np


def tao_quan_the(N, D, can_duoi, can_tren, bo_sinh):
    return bo_sinh.uniform(can_duoi, can_tren, size=(N, D))


def danh_gia(X, f):
    gia_tri = np.asarray(f(X), dtype=float)
    thu_tu = np.argsort(gia_tri)
    return X[thu_tu], gia_tri[thu_tu]


def nhan_ban(X_chon, f_chon, beta):
    n = len(X_chon)
    thu_hang = np.arange(1, n + 1, dtype=float)
    so_ban_sao = np.maximum(1, np.floor(beta / thu_hang).astype(int))
    X_ban_sao = np.repeat(X_chon, so_ban_sao, axis=0)
    f_ban_sao = np.repeat(f_chon, so_ban_sao)
    return X_ban_sao, f_ban_sao


def sieu_dot_bien(X_ban_sao, f_ban_sao, rho, can_duoi, can_tren, bo_sinh):
    so_luong, D = X_ban_sao.shape
    xac_suat = f_ban_sao / (rho * 100.0)
    chon_ca_the = bo_sinh.random(so_luong) <= xac_suat
    if not np.any(chon_ca_the):
        return X_ban_sao.copy()

    X_dot_bien = X_ban_sao.copy()
    mat_na_gen = (bo_sinh.random((so_luong, D)) <= xac_suat[:, None]) & chon_ca_the[:, None]
    if np.any(mat_na_gen):
        gia_tri_moi = bo_sinh.uniform(can_duoi, can_tren, size=(so_luong, D))
        X_dot_bien = np.where(mat_na_gen, gia_tri_moi, X_dot_bien)
    return X_dot_bien


def chon_loc(X_goc, f_goc, X_ban_sao, N, f):
    f_ban_sao = np.asarray(f(X_ban_sao), dtype=float)
    X_gop = np.vstack((X_goc, X_ban_sao))
    f_gop = np.concatenate((f_goc, f_ban_sao))
    thu_tu = np.argsort(f_gop)[:N]
    return X_gop[thu_tu], f_gop[thu_tu], len(X_ban_sao)


def thay_the(X_goc, f_goc, X_ngau_nhien, f_ngau_nhien, N):
    if len(X_ngau_nhien) == 0:
        return X_goc, f_goc
    X_gop = np.vstack((X_goc, X_ngau_nhien))
    f_gop = np.concatenate((f_goc, f_ngau_nhien))
    thu_tu = np.argsort(f_gop)[:N]
    return X_gop[thu_tu], f_gop[thu_tu]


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
        self.d = max(0, d)
        self.hat_giong = hat_giong

    def toi_uu(self):
        bo_sinh = np.random.default_rng(self.hat_giong)
        X = tao_quan_the(self.N, self.D, self.can_duoi, self.can_tren, bo_sinh)
        X, gia_tri = danh_gia(X, self.f)
        so_danh_gia = self.N

        duong_hoi_tu = np.empty(self.T, dtype=float)

        for t in range(self.T):
            X_chon = X[: self.n]
            f_chon = gia_tri[: self.n]

            X_ban_sao, f_ban_sao = nhan_ban(X_chon, f_chon, self.beta)
            X_ban_sao = sieu_dot_bien(X_ban_sao, f_ban_sao, self.rho, self.can_duoi, self.can_tren, bo_sinh)

            X, gia_tri, danh_gia_ban_sao = chon_loc(X, gia_tri, X_ban_sao, self.N, self.f)
            so_danh_gia += danh_gia_ban_sao

            if self.d > 0:
                X_ngau_nhien = tao_quan_the(self.d, self.D, self.can_duoi, self.can_tren, bo_sinh)
                X_ngau_nhien, f_ngau_nhien = danh_gia(X_ngau_nhien, self.f)
                so_danh_gia += self.d
                X, gia_tri = thay_the(X, gia_tri, X_ngau_nhien, f_ngau_nhien, self.N)

            duong_hoi_tu[t] = float(gia_tri[0])

        X_tot_nhat = X[0].copy()
        f_tot_nhat = float(gia_tri[0])
        return X_tot_nhat, f_tot_nhat, duong_hoi_tu, so_danh_gia
