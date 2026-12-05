"""Thuật toán Tuna Swarm Optimization (TSO) và các hàm benchmark."""
import numpy as np


# ----------------------------------------------------------------------------
# Hàm mục tiêu (nhận ma trận (N, dim) hoặc vector (dim,), trả về fitness)
# ----------------------------------------------------------------------------
def sphere(x):
    return np.sum(x**2, axis=-1)


def rastrigin(x):
    return 10 * x.shape[-1] + np.sum(x**2 - 10 * np.cos(2 * np.pi * x), axis=-1)


def ackley(x):
    d = x.shape[-1]
    s1 = np.sum(x**2, axis=-1) / d
    s2 = np.sum(np.cos(2 * np.pi * x), axis=-1) / d
    return -20 * np.exp(-0.2 * np.sqrt(s1)) - np.exp(s2) + 20 + np.e


def rosenbrock(x):
    return np.sum(100 * (x[..., 1:] - x[..., :-1] ** 2) ** 2 + (1 - x[..., :-1]) ** 2, axis=-1)


def griewank(x):
    i = np.sqrt(np.arange(1, x.shape[-1] + 1))
    return 1 + np.sum(x**2, axis=-1) / 4000 - np.prod(np.cos(x / i), axis=-1)


OBJECTIVES = {
    "sphere": {"name": "Sphere", "func": sphere, "lb": -100, "ub": 100},
    "rastrigin": {"name": "Rastrigin", "func": rastrigin, "lb": -5.12, "ub": 5.12},
    "ackley": {"name": "Ackley", "func": ackley, "lb": -32.768, "ub": 32.768},
    "rosenbrock": {"name": "Rosenbrock", "func": rosenbrock, "lb": -30, "ub": 30},
    "griewank": {"name": "Griewank", "func": griewank, "lb": -600, "ub": 600},
}


# ----------------------------------------------------------------------------
# Thuật toán TSO
# ----------------------------------------------------------------------------
class TunaSwarmOptimization:
    def __init__(self, obj_func, dim, lb, ub, NP=50, t_max=200, a=0.7, z=0.05, seed=None):
        self.obj_func = obj_func
        self.dim = dim
        self.lb = np.full(dim, lb, dtype=float) if np.isscalar(lb) else np.asarray(lb, dtype=float)
        self.ub = np.full(dim, ub, dtype=float) if np.isscalar(ub) else np.asarray(ub, dtype=float)
        self.NP = NP
        self.t_max = t_max
        self.a = a
        self.z = z
        self.seed = seed

    def optimize(self):
        rng = np.random.default_rng(self.seed)
        X = rng.random((self.NP, self.dim)) * (self.ub - self.lb) + self.lb
        fitness = self.obj_func(X)

        best_idx = np.argmin(fitness)
        X_best = X[best_idx].copy()
        best_fitness = fitness[best_idx]
        convergence_curve = np.empty(self.t_max)

        for t in range(1, self.t_max + 1):
            sorted_idx = np.argsort(fitness)
            X = X[sorted_idx]
            fitness = fitness[sorted_idx]

            if fitness[0] < best_fitness:
                best_fitness = fitness[0]
                X_best = X[0].copy()

            t_ratio = t / self.t_max
            alpha1 = self.a + (1.0 - self.a) * t_ratio
            alpha2 = (1.0 - self.a) - (1.0 - self.a) * t_ratio

            X_prev = np.vstack((X[0:1], X[:-1]))

            b = rng.random((self.NP, 1))
            l = np.exp(3.0 * np.cos(((self.t_max + 1.0 / t) - 1.0) * np.pi))
            beta = np.exp(b * l) * np.cos(2.0 * np.pi * b)

            X_rand = rng.random((self.NP, self.dim)) * (self.ub - self.lb) + self.lb
            target_spiral = np.where(rng.random((self.NP, 1)) < t_ratio, X_best, X_rand)
            X_spiral = alpha1 * (target_spiral + beta * np.abs(target_spiral - X)) + alpha2 * X_prev

            TF = rng.choice([-1.0, 1.0], size=(self.NP, 1))
            p = (1.0 - t_ratio) ** t_ratio
            X_parabolic = np.where(
                rng.random((self.NP, 1)) < 0.5,
                X_best + rng.random((self.NP, self.dim)) * (X_best - X) + TF * (p**2) * (X_best - X),
                TF * (p**2) * X,
            )

            X_foraging = np.where(rng.random((self.NP, 1)) < 0.5, X_spiral, X_parabolic)
            X_reinit = rng.random((self.NP, self.dim)) * (self.ub - self.lb) + self.lb
            X_new = np.where(rng.random((self.NP, 1)) < self.z, X_reinit, X_foraging)

            X = np.clip(X_new, self.lb, self.ub)
            fitness = self.obj_func(X)
            convergence_curve[t - 1] = best_fitness

        sorted_idx = np.argsort(fitness)
        if fitness[sorted_idx[0]] < best_fitness:
            best_fitness = fitness[sorted_idx[0]]
            X_best = X[sorted_idx[0]].copy()
            convergence_curve[-1] = best_fitness

        return X_best, float(best_fitness), convergence_curve
