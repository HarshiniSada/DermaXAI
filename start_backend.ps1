
Set-Location $PSScriptRoot

$env:TF_ENABLE_ONEDNN_OPTS = "0"
$env:TF_NUM_INTRAOP_THREADS = "4"
$env:TF_NUM_INTEROP_THREADS = "2"

Write-Host "Starting DermaXAI Backend..." -ForegroundColor Cyan
Write-Host "Optimized CPU settings enabled." -ForegroundColor Green
Write-Host "Backend URL: http://127.0.0.1:8001"

& ".\.venv\Scripts\python.exe" -m uvicorn api:app --host 127.0.0.1 --port 8001
