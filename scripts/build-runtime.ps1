# ============================================================================
# 构建嵌入式运行时
# 将 Python、Git、Hermes Agent 下载到 runtime/ 目录
# 运行一次即可，之后打包时会自动包含
# ============================================================================

param(
    [string]$RuntimeDir = ".\runtime"
)

$ErrorActionPreference = "Stop"

function Write-Step { param([string]$Msg) Write-Host "`n→ $Msg" -ForegroundColor Cyan }
function Write-Ok   { param([string]$Msg) Write-Host "✓ $Msg" -ForegroundColor Green }

Write-Host "`n┌─────────────────────────────────────────┐" -ForegroundColor Magenta
Write-Host "│   器灵 · 运行时构建工具                  │" -ForegroundColor Magenta
Write-Host "└─────────────────────────────────────────┘" -ForegroundColor Magenta

# ═══════════ 1. 嵌入式 Python ═══════════
Write-Step "下载嵌入式 Python 3.11..."
$pyDir = "$RuntimeDir\python"
if (Test-Path "$pyDir\python.exe") {
    Write-Ok "Python 已存在，跳过"
} else {
    New-Item -ItemType Directory -Path $pyDir -Force | Out-Null
    $pyVersion = "3.11.9"
    $pyUrl = "https://www.python.org/ftp/python/$pyVersion/python-$pyVersion-embed-amd64.zip"
    $pyZip = "$RuntimeDir\python.zip"
    Invoke-WebRequest -Uri $pyUrl -OutFile $pyZip
    Expand-Archive -Path $pyZip -DestinationPath $pyDir -Force
    Remove-Item $pyZip

    # 解除 site-packages 限制
    $pthFile = "$pyDir\python311._pth"
    (Get-Content $pthFile) -replace '#import site', 'import site' | Set-Content $pthFile

    # 安装 pip
    Invoke-WebRequest -Uri "https://bootstrap.pypa.io/get-pip.py" -OutFile "$pyDir\get-pip.py"
    & "$pyDir\python.exe" "$pyDir\get-pip.py" --no-warn-script-location
    Remove-Item "$pyDir\get-pip.py"

    Write-Ok "Python $pyVersion 已安装"
}

# ═══════════ 2. MinGit ═══════════
Write-Step "下载 MinGit..."
$gitDir = "$RuntimeDir\git"
if (Test-Path "$gitDir\bin\git.exe") {
    Write-Ok "Git 已存在，跳过"
} else {
    New-Item -ItemType Directory -Path $gitDir -Force | Out-Null
    $gitUrl = "https://github.com/git-for-windows/git/releases/download/v2.45.2.windows.1/MinGit-2.45.2-64-bit.zip"
    $gitZip = "$RuntimeDir\git.zip"
    Invoke-WebRequest -Uri $gitUrl -OutFile $gitZip
    Expand-Archive -Path $gitZip -DestinationPath $gitDir -Force
    Remove-Item $gitZip
    Write-Ok "MinGit 已安装"
}

# ═══════════ 3. Hermes Agent ═══════════
Write-Step "克隆 Hermes Agent..."
$hermesDir = "$RuntimeDir\hermes-agent"
if (Test-Path "$hermesDir\pyproject.toml") {
    Write-Ok "Hermes Agent 已存在，跳过"
} else {
    $env:PATH = "$gitDir\cmd;$env:PATH"
    git clone --depth 1 --recurse-submodules https://github.com/NousResearch/hermes-agent.git $hermesDir
    Write-Ok "Hermes Agent 已克隆"
}

# ═══════════ 完成 ═══════════
Write-Host "`n┌─────────────────────────────────────────┐" -ForegroundColor Green
Write-Host "│   运行时构建完成！                        │" -ForegroundColor Green
Write-Host "│   路径: $((Resolve-Path $RuntimeDir).Path)  │" -ForegroundColor Green
Write-Host "└─────────────────────────────────────────┘" -ForegroundColor Green
Write-Host "`n下一步: npm run electron:build`n"
