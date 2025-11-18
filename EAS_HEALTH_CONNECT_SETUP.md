# Enabling Health Connect in EAS Build

## Overview
This guide explains how to enable and test Health Connect in your EAS-built Android app.

## Prerequisites

1. **Device Requirements:**
   - Android 9 (API level 28) or higher ✅ (Now configured in app.json)
   - Health Connect app installed on device
     - For Android 14+: Built into system (Settings → Apps → Health Connect)
     - For Android 13 and below: Install from [Google Play Store](https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata)

2. **EAS Build:**
   - EAS CLI installed and configured
   - EAS project configured (already done)

## Configuration Status

✅ **Already Configured:**
- `@zensein/expo-health-connect` plugin in `app.json`
- `react-native-health-connect` package installed
- `minSdkVersion` set to 28 (Android 9+)
- Health Connect service code implemented
- Safety checks for native module availability

## Steps to Enable Health Connect

### 1. Rebuild with EAS

Since you've updated the `minSdkVersion` and the Health Connect plugin needs native code, rebuild your app:

```bash
# For development build
eas build --platform android --profile development

# Or for preview/production
eas build --platform android --profile preview
```

**Important:** The `@zensein/expo-health-connect` plugin will automatically:
- Add required Health Connect permissions to AndroidManifest.xml
- Configure the native module properly
- Set up the necessary Android dependencies

### 2. Install the Build on Your Device

After the EAS build completes:
1. Download the APK/AAB from the EAS dashboard
2. Install it on your Android device
3. Make sure Health Connect app is installed on the device

### 3. Test Health Connect

1. **Open your app** on the Android device
2. **Navigate to the Metrics screen**
3. **Look for the "🔗 Connect to Health Connect" button**
4. **Tap the button** to request permissions
5. **Grant permissions** in the Health Connect permission dialog
6. **Verify data appears** - metrics should show "(Health Connect)" in subtitles

## Verification Checklist

After installing the EAS build:

- [ ] App installs successfully
- [ ] No crashes on startup
- [ ] Metrics screen loads without errors
- [ ] "Connect to Health Connect" button appears (if Health Connect is available)
- [ ] Permission dialog appears when tapping the button
- [ ] Permissions can be granted
- [ ] Health data appears after granting permissions
- [ ] Console logs show Health Connect status (check with `npx expo start` and view logs)

## Troubleshooting

### Health Connect Not Available

**Symptoms:** Button doesn't appear, or logs show "Native module not available"

**Solutions:**
1. **Verify Health Connect is installed:**
   ```bash
   # On device, check if Health Connect app exists
   # Settings → Apps → Look for "Health Connect"
   ```

2. **Check Android version:**
   - Must be Android 9 (API 28) or higher
   - Settings → About phone → Android version

3. **Rebuild the app:**
   - The native module must be included in the build
   - Make sure you're using an EAS build, not Expo Go

### Permissions Not Working

**Symptoms:** Permission dialog doesn't appear or permissions are denied

**Solutions:**
1. **Check app permissions manually:**
   - Settings → Apps → Your App → Permissions
   - Look for Health Connect permissions

2. **Reinstall the app:**
   - Uninstall and reinstall the EAS build
   - This ensures all permissions are properly registered

3. **Check Health Connect app:**
   - Open Health Connect app
   - Settings → Data access and permissions
   - Verify your app is listed

### No Data Showing

**Symptoms:** Permissions granted but no health data appears

**Solutions:**
1. **Ensure data exists in Health Connect:**
   - Open Health Connect app
   - Check if any apps are syncing data
   - Use Health Connect Toolbox app to add test data

2. **Check date ranges:**
   - Steps: Today's data
   - Sleep: Last night (6 PM yesterday to 10 AM today)
   - Exercise: Today's data
   - Weight: Last 30 days
   - Blood Pressure: Last 7 days
   - Glucose: Last 24 hours

3. **Verify permissions:**
   - Make sure you granted permissions for the specific data types
   - Check console logs for permission status

### Build Errors

**Symptoms:** EAS build fails

**Solutions:**
1. **Check plugin configuration:**
   ```bash
   # Verify app.json has the plugin
   cat app.json | grep health-connect
   ```

2. **Clear cache and rebuild:**
   ```bash
   eas build --platform android --profile development --clear-cache
   ```

3. **Check EAS build logs:**
   - View detailed logs in EAS dashboard
   - Look for Health Connect related errors

## Testing with Health Connect Toolbox

The [Health Connect Toolbox](https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata.toolbox) app allows you to:
- Manually add test data
- Verify data is being read correctly
- Test different data types

**Steps:**
1. Install Health Connect Toolbox
2. Add test data for steps, sleep, exercise, etc.
3. Open your app and grant permissions
4. Verify the test data appears in your app

## Console Logs to Monitor

When testing, watch for these log messages:

```
[Health Connect] Not Android platform  // iOS or web
[Health Connect] Native module not available  // Module not linked
[Health Connect] SDK Status: 2  // Available
[Health Connect] SDK Status: 1  // Installed but not available
[Health Connect] SDK Status: 0  // Not installed
[Health Connect] Available: true/false
```

## Next Steps After Enabling

1. **Test all data types:**
   - Steps, Exercise, Sleep, Hydration
   - Weight, Blood Pressure, Glucose

2. **Test permission flows:**
   - Grant all permissions
   - Grant partial permissions
   - Deny permissions

3. **Test data refresh:**
   - Use the refresh button
   - Verify data updates correctly

4. **Test fallback behavior:**
   - Disable Health Connect
   - Verify app falls back to mock data gracefully

## Notes

- Health Connect is **Android-only**. iOS requires HealthKit integration separately.
- The `@zensein/expo-health-connect` plugin handles all Android manifest configuration automatically.
- Your app gracefully falls back to mock data when Health Connect is unavailable.
- All Health Connect operations are wrapped in try-catch blocks for safety.

## Support

If you encounter issues:
1. Check the console logs for detailed error messages
2. Verify Health Connect app is installed and working
3. Ensure you're testing on a real device (not all emulators support Health Connect)
4. Check that your EAS build includes the native module (not using Expo Go)

