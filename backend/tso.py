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


def chay_pso(f, D, can_duoi, can_tren, N, T, w, c1, c2, hat_giong):
    bo_sinh = np.random.default_rng(hat_giong)
    X = bo_sinh.uniform(can_duoi, can_tren, size=(N, D))
    V = np.zeros((N, D), dtype=float)
    gia_tri = f(X)

    P = X.copy()
    f_P = gia_tri.copy()
    k = int(np.argmin(f_P))
    G = P[k].copy()
    f_G = float(f_P[k])
    duong_hoi_tu = np.empty(T, dtype=float)

    for t in range(T):
        r1 = bo_sinh.random((N, D))
        r2 = bo_sinh.random((N, D))
        V = w * V + c1 * r1 * (P - X) + c2 * r2 * (G - X)
        X = np.clip(X + V, can_duoi, can_tren)
        gia_tri = f(X)

        cai_thien = gia_tri < f_P
        P[cai_thien] = X[cai_thien]
        f_P[cai_thien] = gia_tri[cai_thien]

        k = int(np.argmin(f_P))
        if f_P[k] < f_G:
            f_G = float(f_P[k])
            G = P[k].copy()
        duong_hoi_tu[t] = f_G

    return duong_hoi_tu


def chay_ga(f, D, can_duoi, can_tren, N, T, ti_le_lai, ti_le_dot_bien, hat_giong):
    bo_sinh = np.random.default_rng(hat_giong)
    X = bo_sinh.uniform(can_duoi, can_tren, size=(N, D))
    gia_tri = f(X)
    f_tot = float(np.min(gia_tri))
    duong_hoi_tu = np.empty(T, dtype=float)
    do_lech = (can_tren - can_duoi) * 0.05

    for t in range(T):
        thu_tu = np.argsort(gia_tri)
        X = X[thu_tu]
        gia_tri = gia_tri[thu_tu]

        a1 = bo_sinh.integers(0, N, size=N - 1)
        a2 = bo_sinh.integers(0, N, size=N - 1)
        cha = np.where((gia_tri[a1] < gia_tri[a2])[:, None], X[a1], X[a2])

        b1 = bo_sinh.integers(0, N, size=N - 1)
        b2 = bo_sinh.integers(0, N, size=N - 1)
        me = np.where((gia_tri[b1] < gia_tri[b2])[:, None], X[b1], X[b2])

        chon_lai = (bo_sinh.random(N - 1) < ti_le_lai)[:, None]
        alpha = bo_sinh.random((N - 1, D))
        con = np.where(chon_lai, alpha * cha + (1.0 - alpha) * me, cha)

        mat_na = bo_sinh.random((N - 1, D)) < ti_le_dot_bien
        con = con + np.where(mat_na, bo_sinh.normal(0.0, do_lech, size=(N - 1, D)), 0.0)
        con = np.clip(con, can_duoi, can_tren)

        X = np.vstack((X[0:1], con))
        gia_tri = f(X)
        f_vong = float(np.min(gia_tri))
        if f_vong < f_tot:
            f_tot = f_vong
        duong_hoi_tu[t] = f_tot

    return duong_hoi_tu


def chay_so_sanh_tso(f, D, can_duoi, can_tren, N, T, a, z, so_lan, hat_giong):
    tong_tso = np.zeros(T, dtype=float)
    tong_pso = np.zeros(T, dtype=float)
    tong_ga = np.zeros(T, dtype=float)

    X_tot_nhat = None
    f_nho_nhat = np.inf
    tong_danh_gia = 0

    for lan in range(so_lan):
        moc_hat_giong = None if hat_giong is None else hat_giong + lan
        bo_giai = ToiUuBayCaNgu(f, D, can_duoi, can_tren, N, T, a, z, moc_hat_giong)
        X_lan, f_lan, duong_tso, danh_gia = bo_giai.toi_uu()
        duong_pso = chay_pso(f, D, can_duoi, can_tren, N, T, 0.7, 1.5, 1.5, moc_hat_giong)
        duong_ga = chay_ga(f, D, can_duoi, can_tren, N, T, 0.8, 0.1, moc_hat_giong)

        tong_tso += duong_tso
        tong_pso += duong_pso
        tong_ga += duong_ga
        tong_danh_gia += danh_gia

        if f_lan < f_nho_nhat:
            f_nho_nhat = f_lan
            X_tot_nhat = X_lan

    tso_tb = tong_tso / so_lan
    pso_tb = tong_pso / so_lan
    ga_tb = tong_ga / so_lan

    return X_tot_nhat, float(tso_tb[-1]), tso_tb, pso_tb, ga_tb, tong_danh_gia
