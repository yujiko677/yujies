# YUJIES MAX - batch #2: ads/analytics modules + MuMu Store/SDK
# Usage:
#   powershell -ExecutionPolicy Bypass -File .\ops\batch2-ads-mumu.ps1
#   powershell -ExecutionPolicy Bypass -File .\ops\batch2-ads-mumu.ps1 -Rollback
param([switch]$Rollback)

$adb    = 'D:\Program Files\Netease\MuMuPlayer\nx_main\adb.exe'
$serial = 'emulator-5554'

$packages = @(
  # MuMu Store + shared SDK (in-guest ads, home-screen widget, boot receivers)
  'com.mumu.store',
  'com.mumu.shared.sdk',
  # Android ad / personalization / sandbox mainline modules
  'com.android.ondevicepersonalization.services',
  'com.android.federatedcompute.services',
  'com.android.adservices.api',
  'com.android.sdksandbox'
)

if ($Rollback) {
  Write-Host '=== ROLLBACK batch #2 ==='
  foreach ($p in $packages) {
    Write-Host "pm enable $p"
    & $adb -s $serial shell pm enable --user 0 $p
  }
} else {
  Write-Host '=== APPLY batch #2 ==='
  foreach ($p in $packages) {
    Write-Host "pm disable-user --user 0 $p"
    & $adb -s $serial shell pm disable-user --user 0 $p
  }
}
