param(
  [string]$RepoDir = "C:\cli-plugins",
  [int]$MaxMinutesSinceLastPush = 60
)

$ErrorActionPreference = "Stop"
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")

Set-Location -LiteralPath $RepoDir

$status = git status --porcelain
if (-not $status) {
  Write-Host "No changes to commit."
  exit 0
}

$date = Get-Date -Format "yyyy-MM-dd HH:mm"
$branch = git rev-parse --abbrev-ref HEAD
$commitMsg = "auto: sync $date"

git add -A
git commit -m $commitMsg

$remoteUrl = git remote get-url origin 2>$null
if (-not $remoteUrl) {
  Write-Host "No remote configured; committed locally only."
  exit 0
}

git push origin $branch 2>&1
Write-Host "Pushed to $remoteUrl ($branch)"
