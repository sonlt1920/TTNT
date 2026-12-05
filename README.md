# Tuna Swarm Optimization (TSO) – Web

Giao diện web cho thuật toán TSO: **React + Vite + Tailwind CSS** (frontend) và **Python Flask + NumPy** (backend).

```
TTNT/
├── backend/
│   ├── app.py            # API Flask: /api/functions, /api/optimize
│   ├── tso.py            # Thuật toán TSO + hàm benchmark
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx                     # Trang chính
    │   ├── components/ParamForm.jsx    # Phần trên: nhập tham số + nút Chạy
    │   ├── components/ResultPanel.jsx  # Phần dưới: kết quả, X_best, lịch sử
    │   └── components/ConvergenceChart.jsx
    └── vite.config.js    # proxy /api → http://127.0.0.1:5000
```

## Cài đặt (lần đầu)

```powershell
# Backend
d:\coban.vn\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt

# Frontend
cd frontend
npm install
```

## Chạy khi phát triển (2 terminal)

```powershell
# Terminal 1 – backend
cd backend
d:\coban.vn\.venv\Scripts\python.exe app.py      # http://127.0.0.1:5000

# Terminal 2 – frontend
cd frontend
npm run dev                                       # mở http://localhost:5173
```

## Chạy bản build (1 terminal)

```powershell
cd frontend; npm run build; cd ..\backend
d:\coban.vn\.venv\Scripts\python.exe app.py      # mở http://127.0.0.1:5000
```

Flask tự phục vụ thư mục `frontend/dist` nếu đã build.

## API

`POST /api/optimize`

```json
{ "function": "sphere", "dim": 30, "lb": -100, "ub": 100,
  "NP": 50, "t_max": 1000, "a": 0.7, "z": 0.05, "seed": null }
```

Trả về `best_fitness`, `x_best`, `convergence` (`iteration`, `best` – tối đa 1000 điểm),
`iterations`, `evaluations`, `elapsed_ms`. Dữ liệu sai → HTTP 400 với `error` + `details`.
