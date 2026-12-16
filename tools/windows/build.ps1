# Builds dist\CloudpuffKeep.exe. Needs only what Windows already has (.NET Framework and Edge).
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File tools\windows\build.ps1
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null

# 1. Icon, drawn by the game's own art code
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('cloudpuff-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $tmp | Out-Null
$page = ([Uri](Join-Path $PSScriptRoot 'icon.html')).AbsoluteUri
$dom = Join-Path $tmp 'dom.txt'
Start-Process $edge -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=`"$tmp\p`"", '--virtual-time-budget=3000', '--dump-dom', $page -RedirectStandardOutput $dom -Wait -WindowStyle Hidden
if ((Get-Content $dom -Raw) -notmatch '<pre id="out">PNG:([A-Za-z0-9+/=]+):END') { throw 'The icon could not be drawn.' }
$png = [Convert]::FromBase64String($Matches[1])
[IO.File]::WriteAllBytes((Join-Path $root 'icon.png'), $png)

Add-Type -AssemblyName System.Drawing
$src = [Drawing.Image]::FromStream((New-Object IO.MemoryStream(, $png)))
$parts = foreach ($n in 256, 64, 48, 32, 24, 16) {
  $b = New-Object Drawing.Bitmap $n, $n
  $g = [Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.DrawImage($src, 0, 0, $n, $n); $g.Dispose()
  $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); $b.Dispose()
  [pscustomobject]@{ Size = $n; Data = $m.ToArray() }
}
$ico = Join-Path $PSScriptRoot 'icon.ico'
$w = New-Object IO.BinaryWriter([IO.File]::Create($ico))
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$parts.Count)
$at = 6 + 16 * $parts.Count
foreach ($p in $parts) {
  $s = [byte]($p.Size % 256)
  $w.Write($s); $w.Write($s); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$p.Data.Length); $w.Write([uint32]$at)
  $at += $p.Data.Length
}
foreach ($p in $parts) { $w.Write([byte[]]$p.Data) }
$w.Close()

# 2. The .exe, with the game files inside
$res = @('index.html', 'icon.png') + (Get-ChildItem (Join-Path $root 'js') -Filter *.js | ForEach-Object { 'js/' + $_.Name })
$opts = $res | ForEach-Object { '/resource:' + (Join-Path $root $_) + ',game/' + $_ }
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$out = Join-Path $dist 'CloudpuffKeep.exe'
& $csc /nologo /target:winexe /optimize+ /platform:anycpu "/out:$out" "/win32icon:$ico" /reference:System.Windows.Forms.dll $opts (Join-Path $PSScriptRoot 'Launcher.cs')
if ($LASTEXITCODE) { throw 'The compiler reported an error.' }
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
'{0}  {1:N0} KB' -f $out, ((Get-Item $out).Length / 1KB)
