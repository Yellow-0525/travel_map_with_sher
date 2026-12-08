param(
  [string]$ListPath = "C:\Users\21989\AppData\Local\Temp\poi-list-full.json",
  [int]$Start = 0,
  [int]$Count = 999
)

$ErrorActionPreference = 'Continue'
$root = "G:\桌面\申儿宝宝\呼伦贝尔"
$tmp = "C:\Users\21989\AppData\Local\Temp\xhspic"
$log = Join-Path $tmp "scrape6.log"
$out = Join-Path $tmp "covers7.jsonl"
$jsLinks = Join-Path $tmp "links4.js"
$jsImgs = Join-Path $tmp "imgs4b.js"

$json = Get-Content $ListPath -Raw -Encoding UTF8
$pois = ConvertFrom-Json $json
$n = @($pois).Count
$end = [Math]::Min($n, $Start + $Count)
$ok = 0
$fail = 0

for ($i = $Start; $i -lt $end; $i++) {
  $p = $pois[$i]
  $dir = Join-Path $root ("assets\" + $p.id)
  $have = 0
  if (Test-Path $dir) { $have = (Get-ChildItem $dir -File -ErrorAction SilentlyContinue | Measure-Object).Count }
  if ($have -ge 2) { continue }

  $kw = if ($p.q) { $p.q } else { $p.name }
  $mt = if ($p.match) { $p.match } else { $p.name }
  $u = "https://www.xiaohongshu.com/search_result?keyword=" + [uri]::EscapeDataString($kw)
  browser-act --session visible navigate $u 2>&1 | Out-Null
  Start-Sleep -Seconds (Get-Random -Minimum 8 -Maximum 12)

  $raw = (Get-Content $jsLinks -Raw -Encoding UTF8 | browser-act --session visible eval --stdin 2>&1 | Out-String).Trim()
  $lo = $null
  try { $lo = $raw | ConvertFrom-Json } catch { }
  if (-not $lo -or -not $lo.first -or @($lo.first).Count -eq 0) {
    $fail++
    Add-Content -Path $log -Value ("MISS-SEARCH`t" + $p.id)
    continue
  }

  $urls = @()
  foreach ($lk in @($lo.first)) {
    if ($urls.Count -ge 6) { break }
    browser-act --session visible navigate ("https://www.xiaohongshu.com" + $lk) 2>&1 | Out-Null
    Start-Sleep -Seconds (Get-Random -Minimum 8 -Maximum 12)
    $raw2 = (Get-Content $jsImgs -Raw -Encoding UTF8 | browser-act --session visible eval --stdin 2>&1 | Out-String).Trim()
    $io = $null
    try { $io = $raw2 | ConvertFrom-Json } catch { }
    $titleOk = ($io -and $io.title -and ($io.title -like ("*" + $mt + "*")))
    if ($io -and $io.urls -and $titleOk) {
      foreach ($x in @($io.urls)) {
        if ($urls.Count -ge 6) { break }
        if ($urls -notcontains $x) { $urls += $x }
      }
    }
  }

  if ($urls.Count -eq 0) {
    $fail++
    Add-Content -Path $log -Value ("MISS-NOTE`t" + $p.id)
    continue
  }

  $rec = [pscustomobject]@{ id = $p.id; name = $p.name; urls = @($urls) }
  Add-Content -Path $out -Value ($rec | ConvertTo-Json -Compress) -Encoding UTF8
  $ok++
  Add-Content -Path $log -Value ("OK`t" + $p.id + "`t" + $urls.Count)

  if ($ok % 4 -eq 0) {
    python (Join-Path $tmp "download3.py") $out 2>&1 | Out-Null
  }
  Start-Sleep -Seconds (Get-Random -Minimum 8 -Maximum 12)
}

python (Join-Path $tmp "download3.py") $out 2>&1 | Out-Null
Add-Content -Path $log -Value ("BATCH DONE ok=" + $ok + " fail=" + $fail)
