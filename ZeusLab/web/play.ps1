# ZeusLab player launcher (Windows): serves ONLY the game page and the prebuilt
# engine on this computer (http://localhost:8765/) and opens the default browser.
# Uses only what ships with Windows (PowerShell + .NET HttpListener); no admin
# rights, no installs. No game files are served: the page asks for your own
# Zeus + Poseidon folder.
$ErrorActionPreference = 'Stop'
$Web = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 8765
$Url = "http://localhost:$Port/"
$Engine = if (Test-Path (Join-Path $Web 'build\ezeus.wasm')) { Join-Path $Web 'build' } else { Join-Path $Web 'engine' }
$Files = @{
  '/'                   = @((Join-Path $Web 'index.html'), 'text/html; charset=utf-8')
  '/index.html'         = @((Join-Path $Web 'index.html'), 'text/html; charset=utf-8')
  '/resources.js'       = @((Join-Path $Web 'resources.js'), 'text/javascript')
  '/build/ezeus.js'     = @((Join-Path $Engine 'ezeus.js'), 'text/javascript')
  '/build/ezeus.wasm'   = @((Join-Path $Engine 'ezeus.wasm'), 'application/wasm')
  '/build/release.json' = @((Join-Path $Engine 'release.json'), 'application/json')
}

if (-not (Test-Path $Files['/build/ezeus.wasm'][0])) {
  Write-Host 'The ZeusLab engine is missing (web\engine\ezeus.wasm). Update your copy of the repository.'
  Read-Host 'Press Enter to close'; exit 1
}

# Already running? (same address keeps the browser's saves)
try {
  $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 ($Url + 'zeuslab.json')
  if ($r.Content -match 'zeuslab') { Write-Host "ZeusLab is already running. Opening $Url"; Start-Process $Url; exit 0 }
} catch { }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($Url)
try { $listener.Start() } catch {
  Write-Host "Port $Port is in use by another program. Close it and try again."
  Read-Host 'Press Enter to close'; exit 1
}
Write-Host "ZeusLab is running at $Url (this computer only)."
Write-Host 'Keep this window open while you play. Close it to stop ZeusLab.'
Start-Process $Url

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = $ctx.Request.Url.AbsolutePath
  $res = $ctx.Response
  try {
    if ($path -eq '/zeuslab.json') {
      $bytes = [Text.Encoding]::UTF8.GetBytes('{"app": "zeuslab"}'); $type = 'application/json'
    } elseif ($Files.ContainsKey($path) -and (Test-Path $Files[$path][0])) {
      $bytes = [IO.File]::ReadAllBytes($Files[$path][0]); $type = $Files[$path][1]
    } else {
      $res.StatusCode = 404; $res.Close(); continue
    }
    $res.ContentType = $type
    $res.Headers.Add('Cache-Control', 'no-store')
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } catch { } finally { $res.Close() }
}
