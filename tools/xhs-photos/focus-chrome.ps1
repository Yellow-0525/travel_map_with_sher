# 把 Chrome 窗口置顶并最大化，方便用户看到自动化在做什么。
# 用法: powershell -File focus-chrome.ps1 [-Match "小红书"]
param([string]$Match = "")

Add-Type -Namespace W -Name U -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr hWnd, int nCmdShow);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr hWnd);
'@

$procs = Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }
if (-not $procs) { Write-Output "没有找到可见的 Chrome 窗口"; exit 1 }

$target = $procs | Select-Object -First 1
if ($Match) {
  $hit = $procs | Where-Object { $_.MainWindowTitle -like "*$Match*" } | Select-Object -First 1
  if ($hit) { $target = $hit }
}

[W.U]::ShowWindow($target.MainWindowHandle, 3) | Out-Null   # 3 = 最大化
[W.U]::SetForegroundWindow($target.MainWindowHandle) | Out-Null
Write-Output ("已置顶: " + $target.MainWindowTitle)
