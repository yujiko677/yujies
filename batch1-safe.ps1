# YUJIES MAX - safe optimization batch #1
# Usage:
#   powershell -ExecutionPolicy Bypass -File .\ops\batch1-safe.ps1
#   powershell -ExecutionPolicy Bypass -File .\ops\batch1-safe.ps1 -Rollback
param([switch]$Rollback)

$adb    = 'D:\Program Files\Netease\MuMuPlayer\nx_main\adb.exe'
$serial = 'emulator-5554'

# Packages disabled in batch #1 (unused apps / backup transport / MuMu cloner)
$packages = @(
  'com.android.camera2',
  'com.android.gallery3d',
  'com.android.chromium',
  'com.google.android.contacts',
  'com.android.providers.calendar',
  'com.android.photopicker',
  'com.android.soundpicker',
  'com.android.htmlviewer',
  'com.android.settings.intelligence',
  'com.android.hotspot2.osulogin',
  'com.android.localtransport',
  'com.netease.mumu.cloner'
)

# Global settings changed in batch #1 (value before -> after)
$settings = @(
  @{ key = 'window_animation_scale';     before = '0.5'; after = '0' },
  @{ key = 'transition_animation_scale'; before = '0.5'; after = '0' },
  @{ key = 'animator_duration_scale';    before = '0.5'; after = '0' }
)

if ($Rollback) {
  Write-Host '=== ROLLBACK batch #1 ==='
  foreach ($p in $packages) {
    Write-Host "pm enable $p"
    & $adb -s $serial shell pm enable --user 0 $p
  }
  foreach ($s in $settings) {
    Write-Host "settings put global $($s.key) $($s.before)"
    & $adb -s $serial shell settings put global $s.key $s.before
  }
} else {
  Write-Host '=== APPLY batch #1 ==='
  foreach ($p in $packages) {
    Write-Host "pm disable-user --user 0 $p"
    & $adb -s $serial shell pm disable-user --user 0 $p
  }
  foreach ($s in $settings) {
    Write-Host "settings put global $($s.key) $($s.after)"
    & $adb -s $serial shell settings put global $s.key $s.after
  }
}
