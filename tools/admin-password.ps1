# asks for the admin password twice, checks its length, and hands it to Cloudflare. It is never shown or saved on this PC
param([string]$Exe = "$env:USERPROFILE\.legend-deploy\node_modules\.bin\wrangler.cmd", [string[]]$Rest = @('secret', 'put', 'ADMIN_KEY', '--name', 'ravana-room'), [scriptblock]$Ask = { param($t) Read-Host $t -AsSecureString })
$env:XDG_CONFIG_HOME = "$env:USERPROFILE\.ravana-deploy"; if (-not $env:CLOUDFLARE_ACCOUNT_ID) { throw 'Set CLOUDFLARE_ACCOUNT_ID first' }; $env:CLOUDFLARE_AUTH_USE_KEYRING = 'false'; $env:WRANGLER_SEND_METRICS = 'false'
function ConvertTo-Plain($s) { [Net.NetworkCredential]::new('', $s).Password }
while ($true) {
  $a = ConvertTo-Plain (& $Ask 'New admin password (12 characters or more)')
  if ($a.Length -lt 12) { Write-Host "That has $($a.Length) characters. It needs 12 or more. Try again." -ForegroundColor Yellow; continue }
  if ($a -ne $a.Trim() -or $a -match '[^\x20-\x7e]') { Write-Host 'Use English letters, numbers and signs, with no space at the start or end. Try again.' -ForegroundColor Yellow; continue }
  if ($a -cne (ConvertTo-Plain (& $Ask 'The same password again'))) { Write-Host 'The two are not the same. Try again.' -ForegroundColor Yellow; continue }
  break
}
$a | & $Exe @Rest
exit $LASTEXITCODE
