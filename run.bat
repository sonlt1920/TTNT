@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PY_EXE=.venv\Scripts\python.exe"

if exist "%PY_EXE%" (
    "%PY_EXE%" --version >nul 2>&1
    if errorlevel 1 (
        echo Moi truong .venv cu khong tuong thich voi may nay, dang tao lai...
        rmdir /s /q .venv
    )
)

if not exist "%PY_EXE%" (
    echo Dang tao moi truong ao .venv...
    python -m venv .venv
    if errorlevel 1 (
        echo Loi: Khong tim thay Python tren may. Hay cai Python 3.10+ hoac dung Docker.
        pause
        exit /b 1
    )
)

"%PY_EXE%" -c "import flask, numpy" >nul 2>&1
if errorlevel 1 (
    echo Dang cai dat thu vien Python vao .venv...
    "%PY_EXE%" -m pip install -r backend\requirements.txt
    if errorlevel 1 (
        echo Loi khi cai dat thu vien Python.
        pause
        exit /b 1
    )
)

if not exist "frontend\dist\index.html" (
    echo Dang bien dich giao dien frontend...
    pushd frontend
    if not exist "node_modules" call npm install
    call npm run build
    popd
    if not exist "frontend\dist\index.html" (
        echo Loi khi bien dich giao dien frontend.
        pause
        exit /b 1
    )
)

echo Dang khoi chay may chu tai http://127.0.0.1:5000
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:5000"
"%PY_EXE%" backend\app.py
if errorlevel 1 pause
