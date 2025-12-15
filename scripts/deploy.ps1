Write-Host "Deploying application..."

$SSH_HOST = "ubuntu-server-24"

# Check if pageant is running and assume keys are loaded
$pageantProcess = Get-Process -Name "pageant" -ErrorAction SilentlyContinue
if ($null -eq $pageantProcess) {
    Write-Host "Pageant is not running. Starting pageant..."
    # Start-Process "C:\Path\To\pageant.exe"
    # Start-Sleep -Seconds 5 # Wait for pageant to start
    return
} else {
    Write-Host "Pageant is already running."
}

# Get files to copy with regex
$js = Get-ChildItem -Path ".\dist\rezervacie-calendar\browser" -Recurse -Include *.js | Where-Object { $_.FullName -match "(\.js$)" }
$css = Get-ChildItem -Path ".\dist\rezervacie-calendar\browser" -Recurse -Include *.css | Where-Object { $_.FullName -match "(\.css$)" }

$pscpPath = where.exe pscp.exe

if ($null -eq $pscpPath) {
    Write-Host "pscp.exe not found in PATH. Please install PuTTY and ensure pscp.exe is accessible."
    return
}

$remoteUser = $Env:UserName

# Copy files - overwrite existing ones and rename
foreach ($file in $js) {
    Write-Host "Copying JS file: " $file.FullName
    # Change file name from *.js to calendar.js
    $newName = "calendar.js"
    $remotePath = "/www/rezervacie-calendar/" + $newName
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:${remotePath}"
}

foreach ($file in $css) {
    Write-Host "Copying CSS file: " $file.FullName
    # Change file name from *.css to calendar.css
    $newName = "calendar-style.css"
    $remotePath = "/www/rezervacie-calendar/" + $newName
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:${remotePath}"
}