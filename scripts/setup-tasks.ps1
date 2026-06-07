# Schedule auto-push and update check tasks
$scriptsDir = "C:\cli-plugins\scripts"
$repoDir = "C:\cli-plugins"

# --- Auto-push every 30 minutes ---
$pushAction = New-ScheduledTaskAction -Execute "PowerShell.exe" `
  -Argument "-NoProfile -WindowStyle Hidden -File `"$scriptsDir\auto-push.ps1`" -RepoDir `"$repoDir`""

$pushTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
  -RepetitionInterval (New-TimeSpan -Minutes 30) `
  -RepetitionDuration (New-TimeSpan -Days 365)

Register-ScheduledTask -TaskName "OpenCode AutoPush" -Action $pushAction -Trigger $pushTrigger -RunLevel Limited -Force

# --- Update check daily at 09:00 ---
$updateAction = New-ScheduledTaskAction -Execute "node.exe" `
  -Argument "`"$scriptsDir\check-opencode-update.js`""

$updateTrigger = New-ScheduledTaskTrigger -Daily -At "09:00"

Register-ScheduledTask -TaskName "OpenCode UpdateCheck" -Action $updateAction -Trigger $updateTrigger -RunLevel Limited -Force

Write-Host "Tasks scheduled:"
Get-ScheduledTask -TaskName "OpenCode *" | Format-Table TaskName, State, Triggers -AutoSize
