# Creates "Pageling.lnk" next to this folder: double-click it and Pageling opens in its own
# window (no address bar or tabs), like an app.
# Re-run this script (right-click > Run with PowerShell) if you ever move the folder.

$here  = Split-Path -Parent $MyInvocation.MyCommand.Path
$index = Join-Path $here 'index.html'
$icon  = Join-Path $here 'pageling.ico'
$out   = Join-Path (Split-Path -Parent $here) 'Pageling.lnk'

$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
            "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
            "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$edge   = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
            "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1

# Use the browser you already use (so your saved progress is shared), else whichever is installed.
$default = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice' -ErrorAction SilentlyContinue).ProgId
if     ($default -like 'Chrome*' -and $chrome) { $browser = $chrome }
elseif ($default -like 'MSEdge*' -and $edge)   { $browser = $edge }
elseif ($chrome)                               { $browser = $chrome }
else                                           { $browser = $edge }
if (-not $browser) { throw 'Could not find Google Chrome or Microsoft Edge.' }

$url = ([System.Uri]$index).AbsoluteUri

$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($out)
$lnk.TargetPath       = $browser
$lnk.Arguments        = "--app=`"$url`" --window-size=740,980"
$lnk.WorkingDirectory = $here
$lnk.IconLocation     = "$icon,0"
$lnk.Description      = 'Pageling - your reading companion'
$lnk.Save()

Write-Host "Created: $out"
Write-Host "Opens with: $browser"
