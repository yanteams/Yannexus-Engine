<#
.SYNOPSIS
  Build bản phát hành YanNexus Engine trên Windows.

.DESCRIPTION
  Cài gói, build engine, đóng gói thành release\yannexus-engine-<nền tảng>.tar.gz
  (binary yannexus-engine + LICENSE), ghi release\SHA512SUMS, rồi kiểm tra:
  mã băm khớp và binary Windows chạy đúng phiên bản.

  Mặc định chỉ build cho Windows x64 (máy đang chạy). -All build đủ mọi nền tảng
  (build chéo), giống workflow phát hành trên GitHub.

  -Tag tạo tag v<Version> và đẩy lên GitHub: workflow .github/workflows/release.yml
  sẽ build lại từ đầu và tạo GitHub Release. Bản đã phát hành không bị thay file,
  nên mỗi lần phát hành phải dùng phiên bản mới.

.PARAMETER Version
  Phiên bản engine, ví dụ 2.2.6-yannexus.2. Mặc định: biến YANNEXUS_ENGINE_VERSION,
  nếu không có thì 2.2.6-yannexus.1.

.PARAMETER All
  Build đủ mọi nền tảng thay vì chỉ Windows x64.

.PARAMETER Bun
  Đường dẫn bun.exe (cần 1.4.4 trở lên). Mặc định: biến YANNEXUS_BUN, nếu không có thì bun trên PATH.

.PARAMETER SkipInstall
  Bỏ qua bun install (đã cài gói rồi).

.PARAMETER Tag
  Sau khi build và kiểm tra xong, tạo tag v<Version> và đẩy lên origin để GitHub phát hành.

.EXAMPLE
  .\script\release.ps1

.EXAMPLE
  .\script\release.ps1 -Version 2.2.6-yannexus.2 -All

.EXAMPLE
  .\script\release.ps1 -Version 2.2.6-yannexus.2 -Tag
#>
[CmdletBinding()]
param(
  [string]$Version = $(if ($env:YANNEXUS_ENGINE_VERSION) { $env:YANNEXUS_ENGINE_VERSION } else { "2.2.6-yannexus.1" }),
  [switch]$All,
  [string]$Bun = $env:YANNEXUS_BUN,
  [switch]$SkipInstall,
  [switch]$Tag
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Step([string]$text) { Write-Host "`n==> $text" -ForegroundColor Cyan }
function Fail([string]$text) { Write-Host "LỖI: $text" -ForegroundColor Red; exit 1 }
function Invoke-Checked([string]$exe, [string[]]$arguments) {
  & $exe @arguments
  if ($LASTEXITCODE -ne 0) { Fail "$exe $($arguments -join ' ') thoát với mã $LASTEXITCODE" }
}

if ($Version -notmatch '^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$') { Fail "Phiên bản không hợp lệ: $Version (dạng 2.2.6-yannexus.2)" }

# Bun: cần đúng dòng phiên bản repo khai báo (packageManager) để build và hook pre-push chạy được.
Step "Kiểm tra Bun"
if (-not $Bun) { $Bun = (Get-Command bun -ErrorAction SilentlyContinue).Source }
if (-not $Bun -or -not (Test-Path $Bun)) { Fail "Không tìm thấy bun. Cài Bun 1.4.4 hoặc truyền -Bun <đường dẫn bun.exe>." }
$bunVersion = (& $Bun --version).Trim()
$required = ((Get-Content package.json -Raw | ConvertFrom-Json).packageManager -split "@")[1]
if ([version]$bunVersion -lt [version]$required) { Fail "Bun $bunVersion quá cũ, cần $required trở lên (-Bun <đường dẫn>)." }
# Các script con gọi "bun" theo tên: đưa đúng bản Bun lên đầu PATH cho cả phiên chạy.
$env:PATH = "$(Split-Path -Parent $Bun);$env:PATH"
Write-Host "Bun $bunVersion ($Bun)"

if ($Tag) {
  $dirty = git status --porcelain
  if ($dirty) { Fail "Còn thay đổi chưa commit; commit trước khi gắn tag." }
  git rev-parse -q --verify "refs/tags/v$Version" *> $null
  if ($LASTEXITCODE -eq 0) { Fail "Tag v$Version đã có. Bản đã phát hành không được thay file, hãy dùng phiên bản mới." }
}

if (-not $SkipInstall) {
  Step "Cài gói"
  Invoke-Checked $Bun @("install")
}

Step "Build engine $Version $(if ($All) { '(mọi nền tảng)' } else { '(Windows x64)' })"
$env:YANNEXUS_ENGINE_VERSION = $Version
$buildArgs = @("run", "build:engine")
if ($All) { $buildArgs += "--all" }
Invoke-Checked $Bun $buildArgs

Step "Đóng gói"
Invoke-Checked $Bun @("run", "package:engine")

Step "Kiểm tra SHA512SUMS"
$release = Join-Path $root "release"
foreach ($line in Get-Content (Join-Path $release "SHA512SUMS")) {
  $expected, $name = $line -split "\s+", 2
  $actual = (Get-FileHash -Algorithm SHA512 (Join-Path $release $name)).Hash.ToLower()
  if ($actual -ne $expected) { Fail "Mã băm không khớp: $name" }
  Write-Host "OK  $name"
}

Step "Chạy thử binary Windows"
$check = Join-Path ([System.IO.Path]::GetTempPath()) "yannexus-engine-check-$PID"
New-Item -ItemType Directory -Force $check | Out-Null
try {
  tar -xzf (Join-Path $release "yannexus-engine-windows-x64.tar.gz") -C $check
  if ($LASTEXITCODE -ne 0) { Fail "Không giải nén được bản Windows x64" }
  $reported = & (Join-Path $check "yannexus-engine.exe") --version
  if ("$reported" -notlike "*$Version*") { Fail "Binary báo '$reported', không phải $Version" }
  Write-Host "yannexus-engine.exe --version: $reported"
} finally {
  Remove-Item -Recurse -Force $check -ErrorAction SilentlyContinue
}

Write-Host "`nXong. File phát hành trong $release" -ForegroundColor Green
Get-ChildItem $release -File | ForEach-Object { "{0,10:N1} MB  {1}" -f ($_.Length / 1MB), $_.Name }

if ($Tag) {
  Step "Gắn tag v$Version và đẩy lên GitHub"
  Invoke-Checked git @("tag", "-a", "v$Version", "-m", "YanNexus Engine $Version")
  Invoke-Checked git @("push", "origin", "v$Version")
  Write-Host "Workflow release trên GitHub sẽ build lại và tạo Release v$Version." -ForegroundColor Green
}
