$ErrorActionPreference = "Stop"
$root = "C:\Users\arman\.config\freebuff-desktop\local-projects\b8db0083-af48-4146-95ee-236568b0d3b4"
$stage = Join-Path $env:TEMP "artora-stage"
$out = Join-Path $root "artora-project.zip"
if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
New-Item -ItemType Directory -Path $stage | Out-Null

$excludeDirs = @("node_modules", ".git", "dist", ".freebuff", ".wrangler")
Get-ChildItem -Path $root -Force | Where-Object {
  $excludeDirs -notcontains $_.Name -and $_.Name -ne "artora-project.zip"
} | ForEach-Object {
  Copy-Item -Path $_.FullName -Destination $stage -Recurse -Force
}

# Normalise timestamps so Compress-Archive never hits an out-of-range zip timestamp.
$now = Get-Date
Get-ChildItem -Path $stage -Recurse -Force | ForEach-Object {
  if (-not $_.PSIsContainer) { $_.LastWriteTime = $now }
}

if (Test-Path $out) { Remove-Item -Force $out }
Compress-Archive -Path (Join-Path $stage "*") -DestinationPath $out -CompressionLevel Optimal
Remove-Item -Recurse -Force $stage

Copy-Item $out "C:\Users\arman\Downloads\artora-project.zip" -Force
$hash = (Get-FileHash $out -Algorithm SHA256).Hash.ToLower()
$size = [math]::Round((Get-Item $out).Length / 1MB, 2)
Write-Output "zip=$out sizeMB=$size sha256=$hash"
