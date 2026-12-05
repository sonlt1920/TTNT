"""API Flask cho thuật toán Tuna Swarm Optimization.

Chạy:  python app.py   →  http://127.0.0.1:5000
- GET  /api/functions : danh sách hàm mục tiêu + cận mặc định
- POST /api/optimize  : chạy TSO, trả về kết quả
Nếu đã build frontend (frontend/dist) thì Flask phục vụ luôn giao diện tại "/".
"""
import os
import time
from pathlib import Path

import numpy as np
from flask import Flask, jsonify, request, send_from_directory

from tso import OBJECTIVES, TunaSwarmOptimization

DIST_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"

# Giới hạn để tránh request làm treo server
MAX_DIM = 1000
MAX_NP = 2000
MAX_T = 20000
MAX_WORK = 5e8  # dim * NP * t_max
MAX_CURVE_POINTS = 1000

app = Flask(__name__, static_folder=None)


@app.get("/api/functions")
def list_functions():
    return jsonify([
        {"id": key, "name": f["name"], "lb": f["lb"], "ub": f["ub"]}
        for key, f in OBJECTIVES.items()
    ])


def _parse(body):
    errors = []

    def get(key, cast, label, required=True):
        raw = body.get(key)
        if raw is None or raw == "":
            if required:
                errors.append(f"Thiếu {label}.")
            return None
        try:
            val = cast(raw)
            if cast is int and float(raw) != val:
                raise ValueError
            if not np.isfinite(val):
                raise ValueError
            return val
        except (TypeError, ValueError):
            errors.append(f"{label} phải là số {'nguyên' if cast is int else 'thực'}.")
            return None

    p = {
        "function": body.get("function"),
        "dim": get("dim", int, "Số chiều (dim)"),
        "lb": get("lb", float, "Cận dưới (lb)"),
        "ub": get("ub", float, "Cận trên (ub)"),
        "NP": get("NP", int, "Kích thước quần thể (NP)"),
        "t_max": get("t_max", int, "Số vòng lặp (t_max)"),
        "a": get("a", float, "Hệ số a"),
        "z": get("z", float, "Xác suất z"),
        "seed": get("seed", int, "Seed", required=False),
    }

    if p["function"] not in OBJECTIVES:
        errors.append("Hàm mục tiêu không hợp lệ.")
    if p["dim"] is not None and not 1 <= p["dim"] <= MAX_DIM:
        errors.append(f"Số chiều phải trong [1, {MAX_DIM}].")
    if p["function"] == "rosenbrock" and p["dim"] is not None and p["dim"] < 2:
        errors.append("Hàm Rosenbrock cần số chiều ≥ 2.")
    if p["NP"] is not None and not 2 <= p["NP"] <= MAX_NP:
        errors.append(f"Kích thước quần thể phải trong [2, {MAX_NP}].")
    if p["t_max"] is not None and not 1 <= p["t_max"] <= MAX_T:
        errors.append(f"Số vòng lặp phải trong [1, {MAX_T}].")
    if p["lb"] is not None and p["ub"] is not None and p["lb"] >= p["ub"]:
        errors.append("Cận dưới phải nhỏ hơn cận trên.")
    for k, label in (("a", "Hệ số a"), ("z", "Xác suất z")):
        if p[k] is not None and not 0 <= p[k] <= 1:
            errors.append(f"{label} phải nằm trong [0, 1].")
    if p["seed"] is not None and p["seed"] < 0:
        errors.append("Seed phải ≥ 0.")
    if not errors and p["dim"] * p["NP"] * p["t_max"] > MAX_WORK:
        errors.append("Bài toán quá lớn (dim × NP × t_max vượt giới hạn). Hãy giảm tham số.")
    return p, errors


@app.post("/api/optimize")
def optimize():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Body phải là JSON object.", "details": []}), 400

    p, errors = _parse(body)
    if errors:
        return jsonify({"error": "Dữ liệu không hợp lệ.", "details": errors}), 400

    obj = OBJECTIVES[p["function"]]
    tso = TunaSwarmOptimization(
        obj_func=obj["func"], dim=p["dim"], lb=p["lb"], ub=p["ub"],
        NP=p["NP"], t_max=p["t_max"], a=p["a"], z=p["z"], seed=p["seed"],
    )

    start = time.perf_counter()
    x_best, best_fitness, curve = tso.optimize()
    elapsed_ms = (time.perf_counter() - start) * 1000

    # Rút gọn đường hội tụ để payload nhỏ (giữ điểm cuối)
    n = len(curve)
    idx = np.unique(np.linspace(0, n - 1, min(n, MAX_CURVE_POINTS)).astype(int))

    return jsonify({
        "function": obj["name"],
        "params": p,
        "best_fitness": best_fitness,
        "x_best": x_best.tolist(),
        "convergence": {
            "iteration": (idx + 1).tolist(),
            "best": curve[idx].tolist(),
        },
        "iterations": n,
        "evaluations": p["NP"] * (n + 1),
        "elapsed_ms": elapsed_ms,
    })


# ---------------- phục vụ frontend đã build (tuỳ chọn) ----------------
@app.get("/")
@app.get("/<path:path>")
def frontend(path="index.html"):
    if not DIST_DIR.exists():
        return ("Chưa build frontend. Chạy `npm run dev` trong thư mục frontend "
                "rồi mở http://localhost:5173"), 404
    if (DIST_DIR / path).is_file():
        return send_from_directory(DIST_DIR, path)
    return send_from_directory(DIST_DIR, "index.html")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=os.environ.get("FLASK_DEBUG", "1") == "1")
