import numpy as np


def ham_sphere(x):
    return np.sum(x**2, axis=-1)


def ham_rastrigin(x):
    D = x.shape[-1]
    return 10 * D + np.sum(x**2 - 10 * np.cos(2 * np.pi * x), axis=-1)


def ham_ackley(x):
    D = x.shape[-1]
    s1 = np.sum(x**2, axis=-1) / D
    s2 = np.sum(np.cos(2 * np.pi * x), axis=-1) / D
    return -20 * np.exp(-0.2 * np.sqrt(s1)) - np.exp(s2) + 20 + np.e


def ham_rosenbrock(x):
    return np.sum(100 * (x[..., 1:] - x[..., :-1] ** 2) ** 2 + (1 - x[..., :-1]) ** 2, axis=-1)


def ham_griewank(x):
    i = np.sqrt(np.arange(1, x.shape[-1] + 1))
    return 1 + np.sum(x**2, axis=-1) / 4000 - np.prod(np.cos(x / i), axis=-1)


DANH_SACH_HAM = {
    "sphere": {"ten": "Sphere", "ham": ham_sphere},
    "rastrigin": {"ten": "Rastrigin", "ham": ham_rastrigin},
    "ackley": {"ten": "Ackley", "ham": ham_ackley},
    "rosenbrock": {"ten": "Rosenbrock", "ham": ham_rosenbrock},
    "griewank": {"ten": "Griewank", "ham": ham_griewank},
}


class ToiUuBayCaNgu:
    def __init__(self, f, D, can_duoi, can_tren, N, T, a, z, hat_giong):
        self.f = f
        self.D = D
        self.can_duoi = np.full(D, can_duoi, dtype=float) if np.isscalar(can_duoi) else np.asarray(can_duoi, dtype=float)
        self.can_tren = np.full(D, can_tren, dtype=float) if np.isscalar(can_tren) else np.asarray(can_tren, dtype=float)
        self.N = N
        self.T = T
        self.a = a
        self.z = z
        self.hat_giong = hat_giong

    def toi_uu(self):
        bo_sinh = np.random.default_rng(self.hat_giong)
        X = bo_sinh.random((self.N, self.D)) * (self.can_tren - self.can_duoi) + self.can_duoi
        gia_tri = self.f(X)

        chi_so_tot = int(np.argmin(gia_tri))
        X_tot_nhat = X[chi_so_tot].copy()
        f_tot_nhat = float(gia_tri[chi_so_tot])
        duong_hoi_tu = np.empty(self.T, dtype=float)

        for t in range(1, self.T + 1):
            thu_tu = np.argsort(gia_tri)
            X = X[thu_tu]
            gia_tri = gia_tri[thu_tu]

            ty_le = t / self.T
            alpha1 = self.a + (1.0 - self.a) * ty_le
            alpha2 = (1.0 - self.a) - (1.0 - self.a) * ty_le

            X_truoc = np.vstack((X[0:1], X[:-1]))

            b = bo_sinh.random((self.N, 1))
            l = np.exp(3.0 * np.cos(((self.T + 1.0 / t) - 1.0) * np.pi))
            beta = np.exp(b * l) * np.cos(2.0 * np.pi * b)

            X_ngau_nhien = bo_sinh.random((self.N, self.D)) * (self.can_tren - self.can_duoi) + self.can_duoi
            muc_tieu_xoan = np.where(bo_sinh.random((self.N, 1)) < ty_le, X_tot_nhat, X_ngau_nhien)
            X_xoan_oc = alpha1 * (muc_tieu_xoan + beta * np.abs(muc_tieu_xoan - X)) + alpha2 * X_truoc

            TF = bo_sinh.choice([-1.0, 1.0], size=(self.N, 1))
            p = (1.0 - ty_le) ** ty_le
            X_parabol = np.where(
                bo_sinh.random((self.N, 1)) < 0.5,
                X_tot_nhat + bo_sinh.random((self.N, self.D)) * (X_tot_nhat - X) + TF * (p**2) * (X_tot_nhat - X),
                TF * (p**2) * X,
            )

            X_san_moi = np.where(bo_sinh.random((self.N, 1)) < 0.5, X_xoan_oc, X_parabol)
            X_khoi_tao = bo_sinh.random((self.N, self.D)) * (self.can_tren - self.can_duoi) + self.can_duoi
            X_moi = np.where(bo_sinh.random((self.N, 1)) < self.z, X_khoi_tao, X_san_moi)

            X = np.clip(X_moi, self.can_duoi, self.can_tren)
            gia_tri = self.f(X)

            chi_so_vong = int(np.argmin(gia_tri))
            if gia_tri[chi_so_vong] < f_tot_nhat:
                f_tot_nhat = float(gia_tri[chi_so_vong])
                X_tot_nhat = X[chi_so_vong].copy()

            duong_hoi_tu[t - 1] = f_tot_nhat

        so_danh_gia = self.N * (self.T + 1)
        return X_tot_nhat, f_tot_nhat, duong_hoi_tu, so_danh_gia
