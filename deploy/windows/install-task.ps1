# 감시 프로그램 등록 — 관리자 PowerShell 에서 실행 (2027-01-01, D-71, docs/Design/17_OPERATION.md)
#   등록: powershell -ExecutionPolicy Bypass -File deploy\windows\install-task.ps1
#   해제: powershell -ExecutionPolicy Bypass -File deploy\windows\install-task.ps1 -Remove
# PC 를 켜면 로그인하지 않아도 서버가 켜집니다. 권한이 적은 윈도우 기본 계정(LOCAL SERVICE)으로 실행합니다.
param([string]$ServerDir = 'C:\GongGanDaWon_Server', [string]$StorageDir = 'C:\GongGanDaWon_Storage', [string]$CopyDir = '', [switch]$Remove)
$ErrorActionPreference = 'Stop'
$task = 'GongganDawon'
$rule = 'GongganDawon Web (80, 443)'

$me = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw '관리자 권한으로 연 PowerShell 에서 실행해 주세요.' }

if ($Remove) {
  if (Test-Path "$ServerDir\run") { Set-Content -Path "$ServerDir\run\command.txt" -Value 'stop' -Encoding ascii; Start-Sleep -Seconds 15 }
  Unregister-ScheduledTask -TaskName $task -Confirm:$false -ErrorAction SilentlyContinue
  Remove-NetFirewallRule -DisplayName $rule -ErrorAction SilentlyContinue
  Write-Host '등록을 해제했습니다. 파일과 DB 는 그대로입니다.'
  return
}

$node = (Get-Command node.exe).Source
foreach ($f in @("$ServerDir\bin\supervisor.mjs", "$ServerDir\config\.env")) { if (-not (Test-Path $f)) { throw "파일이 없습니다: $f  (먼저 npm run ops:init)" } }
if (-not (Test-Path "$ServerDir\bin\caddy.exe")) { Write-Warning "$ServerDir\bin\caddy.exe 가 없습니다. 내려받아 넣기 전에는 밖에서 접속할 수 없습니다." }

# 폴더 권한: 관리자·시스템·지금 사용자는 전체, LOCAL SERVICE 는 쓰기. 다른 사용자는 볼 수 없음 (S-1-5-19 = LOCAL SERVICE, S-1-5-18 = SYSTEM, S-1-5-32-544 = Administrators)
$mySid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
foreach ($dir in @($ServerDir, $StorageDir)) {
  & icacls.exe $dir /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' '*S-1-5-19:(OI)(CI)M' "*${mySid}:(OI)(CI)F" /Q | Out-Null
  if ($LASTEXITCODE) { throw "폴더 권한을 바꾸지 못했습니다: $dir" }
}
if ($CopyDir) { & icacls.exe $CopyDir /grant '*S-1-5-19:(OI)(CI)M' /Q | Out-Null }

$action = New-ScheduledTaskAction -Execute $node -Argument "`"$ServerDir\bin\supervisor.mjs`"" -WorkingDirectory $ServerDir
$trigger = New-ScheduledTaskTrigger -AtStartup
$who = New-ScheduledTaskPrincipal -UserId 'S-1-5-19' -LogonType ServiceAccount
$set = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $task -Action $action -Trigger $trigger -Principal $who -Settings $set -Description '공간다원 서버 감시 프로그램' -Force | Out-Null

# 밖에서 들어오는 것은 웹(80·443)만. 4000(서버)·3306(DB)은 열지 않음
Remove-NetFirewallRule -DisplayName $rule -ErrorAction SilentlyContinue
New-NetFirewallRule -DisplayName $rule -Direction Inbound -Protocol TCP -LocalPort 80, 443 -Action Allow | Out-Null

# 전원을 꽂은 동안 절전으로 들어가지 않게 함
& powercfg.exe /change standby-timeout-ac 0
& powercfg.exe /change hibernate-timeout-ac 0

Start-ScheduledTask -TaskName $task
Write-Host '등록하고 실행했습니다. 잠시 뒤 backend 폴더에서 npm run ops:check 로 확인해 주세요.'
