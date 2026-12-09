import os
import sys
import time
from pathlib import Path
import numpy as np
from flask import Flask, jsonify, request, send_from_directory

THU_MUC_BACKEND = Path(__file__).resolve().parent
if str(THU_MUC_BACKEND) not in sys.path:
    sys.path.insert(0, str(THU_MUC_BACKEND))

from clonalg import ChonLocDongVoTinh
from tso import DANH_SACH_HAM, chay_so_sanh_tso

THU_MUC_GIAO_DIEN = THU_MUC_BACKEND.parent / "frontend" / "dist"

GIOI_HAN_D = 1000
GIOI_HAN_N = 2000
GIOI_HAN_T = 20000
GIOI_HAN_SO_LAN = 50
GIOI_HAN_KHOI_LUONG = 5e8
GIOI_HAN_DIEM_BIEU_DO = 1000

DANH_SACH_THUAT_TOAN = {
    "tso": {
        "ma": "tso",
        "ten": "Tuna Swarm Optimization (TSO)",
        "ten_ngan": "TSO",
    },
    "clonalg": {
        "ma": "clonalg",
        "ten": "Clonal Selection Algorithm (CLONALG)",
        "ten_ngan": "CLONALG",
    },
}

ung_dung = Flask(__name__, static_folder=None)


@ung_dung.get("/api/thuat-toan")
def lay_danh_sach_thuat_toan():
    return jsonify(list(DANH_SACH_THUAT_TOAN.values()))


@ung_dung.get("/api/ham-muc-tieu")
def lay_danh_sach_ham():
    return jsonify([
        {"ma": ma, "ten": thong_tin["ten"]}
        for ma, thong_tin in DANH_SACH_HAM.items()
    ])


def phan_tich_du_lieu(du_lieu):
    danh_sach_loi = []

    def doc_so(khoa, kieu, nhan, bat_buoc=True):
        gia_tri_tho = du_lieu.get(khoa)
        if gia_tri_tho is None or gia_tri_tho == "":
            if bat_buoc:
                danh_sach_loi.append(f"Thiếu {nhan}.")
            return None
        if isinstance(gia_tri_tho, bool):
            danh_sach_loi.append(f"{nhan} phải là số {'nguyên' if kieu is int else 'thực'}.")
            return None
        try:
            so = kieu(gia_tri_tho)
            if kieu is int and float(gia_tri_tho) != so:
                raise ValueError
            if not np.isfinite(so):
                raise ValueError
            return so
        except (TypeError, ValueError, OverflowError):
            danh_sach_loi.append(f"{nhan} phải là số {'nguyên' if kieu is int else 'thực'}.")
            return None

    thuat_toan = du_lieu.get("thuat_toan")
    if thuat_toan not in DANH_SACH_THUAT_TOAN:
        danh_sach_loi.append("Chưa chọn thuật toán hợp lệ (tso hoặc clonalg).")

    tham_so = {
        "thuat_toan": thuat_toan,
        "ham_muc_tieu": du_lieu.get("ham_muc_tieu"),
        "D": doc_so("D", int, "Số chiều (D)"),
        "can_duoi": doc_so("can_duoi", float, "Cận dưới (lb)"),
        "can_tren": doc_so("can_tren", float, "Cận trên (ub)"),
        "N": doc_so("N", int, "Kích thước quần thể (N)"),
        "T": doc_so("T", int, "Số vòng lặp (T)"),
        "hat_giong": doc_so("hat_giong", int, "Hạt giống ngẫu nhiên", bat_buoc=False),
    }

    if thuat_toan == "tso":
        tham_so["a"] = doc_so("a", float, "Hệ số a")
        tham_so["z"] = doc_so("z", float, "Xác suất z")
        tham_so["so_lan"] = doc_so("so_lan", int, "Số lần chạy trung bình")
    elif thuat_toan == "clonalg":
        tham_so["n"] = doc_so("n", int, "Số kháng thể chọn lọc (n)")
        tham_so["beta"] = doc_so("beta", float, "Hệ số nhân bản (β)")
        tham_so["rho"] = doc_so("rho", float, "Hệ số đột biến (ρ)")
        tham_so["d"] = doc_so("d", int, "Số cá thể thay thế (d)")

    if tham_so["ham_muc_tieu"] not in DANH_SACH_HAM:
        danh_sach_loi.append("Chưa chọn hàm mục tiêu hợp lệ.")
    if tham_so["D"] is not None and not 1 <= tham_so["D"] <= GIOI_HAN_D:
        danh_sach_loi.append(f"Số chiều (D) phải trong [1, {GIOI_HAN_D}].")
    if tham_so["ham_muc_tieu"] == "rosenbrock" and tham_so["D"] is not None and tham_so["D"] < 2:
        danh_sach_loi.append("Hàm Rosenbrock cần số chiều D ≥ 2.")
    if tham_so["N"] is not None and not 2 <= tham_so["N"] <= GIOI_HAN_N:
        danh_sach_loi.append(f"Kích thước quần thể (N) phải trong [2, {GIOI_HAN_N}].")
    if tham_so["T"] is not None and not 1 <= tham_so["T"] <= GIOI_HAN_T:
        danh_sach_loi.append(f"Số vòng lặp (T) phải trong [1, {GIOI_HAN_T}].")
    if tham_so["can_duoi"] is not None and tham_so["can_tren"] is not None:
        if tham_so["can_duoi"] >= tham_so["can_tren"]:
            danh_sach_loi.append("Cận dưới phải nhỏ hơn cận trên.")
        elif not np.isfinite(tham_so["can_tren"] - tham_so["can_duoi"]):
            danh_sach_loi.append("Khoảng cách giữa cận trên và cận dưới quá lớn.")
    if tham_so["hat_giong"] is not None and tham_so["hat_giong"] < 0:
        danh_sach_loi.append("Hạt giống ngẫu nhiên phải ≥ 0.")

    if thuat_toan == "tso":
        for k, nhan in (("a", "Hệ số a"), ("z", "Xác suất z")):
            if tham_so[k] is not None and not 0 <= tham_so[k] <= 1:
                danh_sach_loi.append(f"{nhan} phải nằm trong [0, 1].")
        if tham_so["so_lan"] is not None and not 1 <= tham_so["so_lan"] <= GIOI_HAN_SO_LAN:
            danh_sach_loi.append(f"Số lần chạy trung bình phải trong [1, {GIOI_HAN_SO_LAN}].")
    elif thuat_toan == "clonalg":
        if tham_so["n"] is not None and tham_so["N"] is not None and not 1 <= tham_so["n"] <= tham_so["N"]:
            danh_sach_loi.append("Số kháng thể chọn lọc (n) phải trong [1, N].")
        if tham_so["beta"] is not None and not 0.01 <= tham_so["beta"] <= 10:
            danh_sach_loi.append("Hệ số nhân bản (β) phải trong [0.01, 10].")
        if tham_so["rho"] is not None and not 0.1 <= tham_so["rho"] <= 20:
            danh_sach_loi.append("Hệ số đột biến (ρ) phải trong [0.1, 20].")
        if tham_so["d"] is not None and tham_so["N"] is not None and not 0 <= tham_so["d"] < tham_so["N"]:
            danh_sach_loi.append("Số cá thể thay thế (d) phải trong [0, N - 1].")

    if not danh_sach_loi:
        if thuat_toan == "tso":
            khoi_luong = tham_so["D"] * tham_so["N"] * tham_so["T"] * tham_so["so_lan"] * 3
        else:
            thu_hang = np.arange(1, tham_so["n"] + 1, dtype=float)
            tong_ban_sao = int(np.sum(np.minimum(200, np.maximum(1, np.round(tham_so["beta"] * tham_so["N"] / thu_hang)))))
            khoi_luong = tham_so["D"] * (tong_ban_sao + tham_so["d"]) * tham_so["T"]
        if khoi_luong > GIOI_HAN_KHOI_LUONG:
            danh_sach_loi.append("Bài toán quá lớn so với giới hạn máy chủ. Hãy giảm tham số.")

    return tham_so, danh_sach_loi


@ung_dung.post("/api/toi-uu")
def chay_toi_uu():
    du_lieu = request.get_json(silent=True)
    if not isinstance(du_lieu, dict):
        return jsonify({"loi": "Dữ liệu gửi lên phải là JSON hợp lệ.", "chi_tiet": []}), 400

    tham_so, danh_sach_loi = phan_tich_du_lieu(du_lieu)
    if danh_sach_loi:
        return jsonify({"loi": "Dữ liệu đầu vào chưa hợp lệ.", "chi_tiet": danh_sach_loi}), 400

    thong_tin_ham = DANH_SACH_HAM[tham_so["ham_muc_tieu"]]
    thong_tin_tt = DANH_SACH_THUAT_TOAN[tham_so["thuat_toan"]]

    bat_dau = time.perf_counter()
    if tham_so["thuat_toan"] == "clonalg":
        bo_giai = ChonLocDongVoTinh(
            f=thong_tin_ham["ham"],
            D=tham_so["D"],
            can_duoi=tham_so["can_duoi"],
            can_tren=tham_so["can_tren"],
            N=tham_so["N"],
            T=tham_so["T"],
            n=tham_so["n"],
            beta=tham_so["beta"],
            rho=tham_so["rho"],
            d=tham_so["d"],
            hat_giong=tham_so["hat_giong"],
        )
        X_tot_nhat, f_tot_nhat, duong_hoi_tu, so_danh_gia = bo_giai.toi_uu()
        thoi_gian_ms = (time.perf_counter() - bat_dau) * 1000

        if not np.isfinite(f_tot_nhat) or not np.all(np.isfinite(X_tot_nhat)) or not np.all(np.isfinite(duong_hoi_tu)):
            return jsonify({
                "loi": "Giá trị tính toán bị tràn số.",
                "chi_tiet": ["Hãy thu hẹp khoảng cận dưới và cận trên."],
            }), 400

        so_diem = len(duong_hoi_tu)
        chi_so = np.unique(np.linspace(0, so_diem - 1, min(so_diem, GIOI_HAN_DIEM_BIEU_DO)).astype(int))

        return jsonify({
            "thuat_toan": thong_tin_tt["ma"],
            "ten_thuat_toan": thong_tin_tt["ten"],
            "ten_ngan": thong_tin_tt["ten_ngan"],
            "ten_ham": thong_tin_ham["ten"],
            "tham_so": tham_so,
            "f_tot_nhat": f_tot_nhat,
            "X_tot_nhat": X_tot_nhat.tolist(),
            "hoi_tu": {
                "vong_lap": (chi_so + 1).tolist(),
                "gia_tri": duong_hoi_tu[chi_so].tolist(),
            },
            "so_vong_lap": so_diem,
            "so_danh_gia": int(so_danh_gia),
            "thoi_gian_ms": thoi_gian_ms,
        })

    X_tot_nhat, f_tot_nhat, tso_tb, pso_tb, ga_tb, so_danh_gia = chay_so_sanh_tso(
        f=thong_tin_ham["ham"],
        D=tham_so["D"],
        can_duoi=tham_so["can_duoi"],
        can_tren=tham_so["can_tren"],
        N=tham_so["N"],
        T=tham_so["T"],
        a=tham_so["a"],
        z=tham_so["z"],
        so_lan=tham_so["so_lan"],
        hat_giong=tham_so["hat_giong"],
    )
    thoi_gian_ms = (time.perf_counter() - bat_dau) * 1000

    if (
        not np.isfinite(f_tot_nhat)
        or not np.all(np.isfinite(tso_tb))
        or not np.all(np.isfinite(pso_tb))
        or not np.all(np.isfinite(ga_tb))
    ):
        return jsonify({
            "loi": "Giá trị tính toán bị tràn số.",
            "chi_tiet": ["Hãy thu hẹp khoảng cận dưới và cận trên."],
        }), 400

    so_diem = len(tso_tb)
    chi_so = np.unique(np.linspace(0, so_diem - 1, min(so_diem, GIOI_HAN_DIEM_BIEU_DO)).astype(int))

    return jsonify({
        "thuat_toan": thong_tin_tt["ma"],
        "ten_thuat_toan": thong_tin_tt["ten"],
        "ten_ngan": thong_tin_tt["ten_ngan"],
        "ten_ham": thong_tin_ham["ten"],
        "tham_so": tham_so,
        "f_tot_nhat": f_tot_nhat,
        "X_tot_nhat": X_tot_nhat.tolist(),
        "hoi_tu": {
            "vong_lap": (chi_so + 1).tolist(),
            "gia_tri": tso_tb[chi_so].tolist(),
            "tso": tso_tb[chi_so].tolist(),
            "pso": pso_tb[chi_so].tolist(),
            "ga": ga_tb[chi_so].tolist(),
        },
        "so_vong_lap": so_diem,
        "so_danh_gia": int(so_danh_gia),
        "thoi_gian_ms": thoi_gian_ms,
    })


@ung_dung.get("/")
@ung_dung.get("/<path:duong_dan>")
def phuc_vu_giao_dien(duong_dan="index.html"):
    if duong_dan == "api" or duong_dan.startswith("api/"):
        return jsonify({"loi": "Không tìm thấy đường dẫn API.", "chi_tiet": []}), 404
    if not THU_MUC_GIAO_DIEN.exists():
        return "Chưa biên dịch giao diện. Hãy chạy npm run build trong thư mục frontend.", 404
    tep_dich = (THU_MUC_GIAO_DIEN / duong_dan).resolve()
    if tep_dich.is_relative_to(THU_MUC_GIAO_DIEN.resolve()) and tep_dich.is_file():
        return send_from_directory(THU_MUC_GIAO_DIEN, duong_dan)
    return send_from_directory(THU_MUC_GIAO_DIEN, "index.html")


if __name__ == "__main__":
    dia_chi = os.environ.get("HOST", "127.0.0.1")
    cong = int(os.environ.get("PORT", "5000"))
    ung_dung.run(host=dia_chi, port=cong, debug=os.environ.get("FLASK_DEBUG", "0") == "1")
