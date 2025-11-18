# Health Connect Integration Setup Guide

## Overview
This guide explains how to set up and test the Android Health Connect integration in the Crystal app.

## Prerequisites

1. **Android Device Requirements:**
   - Android 9 (API level 28) or higher
   - Health Connect app installed (available from Google Play Store)
   - Device must be running Android (not iOS)

2. **Development Setup:**
   - Expo development build (not Expo Go, as Health Connect requires native modules)
   - Android Studio (for building Android app)

## Installation Steps

### 1. Install Dependencies
The dependencies have already been installed:
```bash
npm install react-native-health-connect @zensein/expo-health-connect
```

### 2. Configure Expo
The `app.json` has been configured with the Health Connect plugin:
```json
"plugins": [
  "@zensein/expo-health-connect"
]
```

### 3. Rebuild the App
Since Health Connect requires native modules, you need to create a new development build:

```bash
# For Android
npx expo prebuild --clean
npx expo run:android
```

Or if using EAS Build:
```bash
eas build --platform android --profile development
```

## Usage

### Requesting Permissions

When you first open the Metrics screen on an Android device:
1. If Health Connect is available, you'll see a "🔗 Connect to Health Connect" button
2. Tap the button to request permissions
3. Health Connect will show a permission dialog
4. Grant permissions for the data types you want to share

### Fetching Data

Once permissions are granted:
1. Data will automatically fetch on app load
2. Use the "🔄 Refresh from Health Connect" button to manually refresh
3. Real data will replace mock data where available
4. Metrics show "(Health Connect)" in subtitle when using real data

### Supported Data Types

The integration fetches the following data types from Health Connect:

- ✅ **Steps** - Daily step count
- ✅ **Exercise** - Exercise sessions (minutes)
- ✅ **Sleep** - Sleep sessions (hours)
- ✅ **Hydration** - Water intake (liters)
- ✅ **Weight** - Most recent weight (kg)
- ✅ **Blood Pressure** - Most recent reading (mmHg)
- ✅ **Glucose** - Most recent blood glucose reading (mg/dL)

### Data Fallback

- If Health Connect is not available → Uses mock data
- If permissions are not granted → Uses mock data
- If data is not available → Uses mock data for that metric
- On iOS → Always uses mock data (Health Connect is Android-only)

## Testing

### Test on Real Device

1. Install Health Connect from Google Play Store
2. Connect some health apps to Health Connect (e.g., Fitbit, Google Fit)
3. Ensure you have some health data synced
4. Run the app on your Android device
5. Navigate to the Metrics screen
6. Grant permissions when prompted
7. Verify that real data appears (check subtitles for "(Health Connect)")

### Test with Health Connect Toolbox

The Health Connect Toolbox app (available from Google Play) allows you to:
- Manually add test data
- Verify data is being read correctly
- Test different data types

## Troubleshooting

### Health Connect Not Available

**Issue:** "Connect to Health Connect" button doesn't appear

**Solutions:**
- Ensure Health Connect app is installed
- Check Android version (must be 9+)
- Verify you're on a physical device or emulator with Google Play Services

### Permissions Not Working

**Issue:** Permissions are denied or not requesting

**Solutions:**
- Check app permissions in Android Settings
- Reinstall the app after adding the plugin
- Ensure you've run `npx expo prebuild` after adding the plugin

### No Data Showing

**Issue:** Permissions granted but no data appears

**Solutions:**
- Ensure you have data synced in Health Connect
- Check that other apps are writing data to Health Connect
- Use Health Connect Toolbox to add test data
- Verify date ranges (e.g., steps are for today, sleep is for last night)

### Build Errors

**Issue:** App won't build after adding Health Connect

**Solutions:**
- Run `npx expo prebuild --clean`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Expo cache: `npx expo start --clear`

## API Reference

### Hook: `useHealthConnect()`

```typescript
const {
  isAvailable,        // boolean - Is Health Connect available?
  permissions,        // Object - Current permission status
  metrics,            // HealthConnectMetrics | null - Fetched data
  isLoading,          // boolean - Is data loading?
  error,              // string | null - Error message if any
  requestPermissions, // () => Promise<void> - Request permissions
  refreshMetrics,     // () => Promise<void> - Refresh data
  hasAllPermissions,  // boolean - Are all permissions granted?
} = useHealthConnect();
```

### Service: `fetchHealthConnectMetrics()`

```typescript
const metrics = await fetchHealthConnectMetrics();
// Returns HealthConnectMetrics with all available data
```

## Next Steps

1. **Test on Real Device:** Build and test on an Android device with Health Connect
2. **Add More Data Types:** Extend to fetch additional metrics if needed
3. **Calculate Derived Metrics:** Add time-in-range, A1C estimates from glucose data
4. **Add Background Sync:** Implement periodic background data fetching
5. **Add Data Caching:** Cache data locally for offline access

## Notes

- Health Connect is Android-only. For iOS, consider HealthKit integration separately.
- Some diabetes-specific data (insulin, carbs) may not be available in Health Connect
- Glucose data requires CGM apps that sync to Health Connect
- The integration gracefully falls back to mock data when Health Connect is unavailable

