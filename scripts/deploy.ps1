Write-Host "Deploying application..."

$SSH_HOST = "ubuntu-server-24"
$remoteUser = $Env:UserName
$packageJson = Get-Content -Path ".\package.json" | ConvertFrom-Json
$version = $packageJson.version
$buildTimestamp = Get-Date -Format "yyyyMMdd.HHmmss"
$buildMetadata = "$version-build.$buildTimestamp"

# Remote configuration
$remoteBuildBase = "/www/rezervacie-calendar"
$remoteVersionPathTimestamped = "$remoteBuildBase/versions/$buildMetadata"
$remoteSymlinks = "$remoteBuildBase/symlinks"

# Retention policy: keep last 20 versions
$retentionCount = 20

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

$calendarJs = $js | Select-Object -First 1
$calendarCss = $css | Select-Object -First 1

# Function to compute SHA256 hash (compatible with older PowerShell versions)
function Get-SHA256Hash {
    param([string]$FilePath)
    $sha256 = [System.Security.Cryptography.SHA256]::Create()
    $stream = [System.IO.File]::OpenRead($FilePath)
    $hash = $sha256.ComputeHash($stream)
    $stream.Close()
    return [System.BitConverter]::ToString($hash).Replace("-", "").ToLower()
}

$calendarJsHash = if ($calendarJs) { Get-SHA256Hash -FilePath $calendarJs.FullName } else { "" }
$calendarCssHash = if ($calendarCss) { Get-SHA256Hash -FilePath $calendarCss.FullName } else { "" }

$pscpPath = where.exe pscp.exe
$plinkPath = where.exe plink.exe

if ($null -eq $pscpPath) {
    Write-Host "pscp.exe not found in PATH. Please install PuTTY and ensure pscp.exe is accessible."
    return
}

if ($null -eq $plinkPath) {
    Write-Host "plink.exe not found in PATH. Please install PuTTY and ensure plink.exe is accessible."
    return
}

# Get git commit hash for build metadata
$gitCommit = (git rev-parse --short HEAD 2>$null) -or "unknown"

# Create build metadata
$versionMetadata = @{
    version = $version
    buildMetadata = $buildMetadata
    timestamp = (Get-Date -Format "o")
    gitCommit = $gitCommit
    buildPath = $remoteVersionPathTimestamped
    assets = @{
        calendarJsSha256 = $calendarJsHash
        calendarCssSha256 = $calendarCssHash
    }
} | ConvertTo-Json

# Save version.json locally
$versionJsonPath = ".\dist\rezervacie-calendar\browser\version.json"
$versionMetadata | Out-File -FilePath $versionJsonPath -Encoding UTF8
Write-Host "Created version.json: $versionMetadata"

# Create remote directory structure
Write-Host "Setting up remote directory structure..."
& $plinkPath -batch ${remoteUser}@${SSH_HOST} "mkdir -p $remoteVersionPathTimestamped && mkdir -p $remoteSymlinks && mkdir -p $remoteBuildBase/latest && mkdir -p $remoteBuildBase/stable"

# Copy files - organized by version
Write-Host "Copying build artifacts to version: $buildMetadata"

foreach ($file in $js) {
    Write-Host "Copying JS file: $($file.FullName)"
    $newName = "calendar.js"
    $remotePath = "$remoteVersionPathTimestamped/$newName"
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:${remotePath}"
    
    # Also copy to latest folder
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:$remoteBuildBase/latest/$newName"
}

foreach ($file in $css) {
    Write-Host "Copying CSS file: $($file.FullName)"
    $newName = "calendar-style.css"
    $remotePath = "$remoteVersionPathTimestamped/$newName"
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:${remotePath}"
    
    # Also copy to latest folder
    & $pscpPath $file.FullName "${remoteUser}@${SSH_HOST}:$remoteBuildBase/latest/$newName"
}

# Copy version metadata
Write-Host "Copying version metadata..."
& $pscpPath $versionJsonPath "${remoteUser}@${SSH_HOST}:${remoteVersionPathTimestamped}/version.json"
& $pscpPath $versionJsonPath "${remoteUser}@${SSH_HOST}:$remoteBuildBase/latest/version.json"

# Update symlinks - point current and latest to new version
Write-Host "Updating symlinks..."
& $plinkPath -batch ${remoteUser}@${SSH_HOST} "cd $remoteSymlinks && rm -f current latest && ln -s ../versions/$buildMetadata current && ln -s ../versions/$buildMetadata latest"

# Update stable symlink (initially points to new version, can be manually adjusted)
Write-Host "Setting stable symlink to latest version..."
& $plinkPath -batch ${remoteUser}@${SSH_HOST} "cd $remoteSymlinks && rm -f stable && ln -s ../versions/$buildMetadata stable"

# Cleanup old versions (keep last N versions)
Write-Host "Cleaning up old versions (keeping last $retentionCount)..."
& $plinkPath -batch ${remoteUser}@${SSH_HOST} "cd $remoteBuildBase/versions && ls -t -d */ | tail -n +$($retentionCount + 1) | xargs -r rm -rf"

Write-Host "Deployment complete!"
Write-Host "Version: $version"
Write-Host "Build: $buildMetadata"
Write-Host "Remote path: $remoteVersionPathTimestamped"