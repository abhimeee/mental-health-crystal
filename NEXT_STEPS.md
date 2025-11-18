# Next Steps - Testing Health Connect Integration

## ✅ Current Status
- EAS build completed successfully
- App installed on Android device
- App is showing dummy/mock metrics data (expected until Health Connect is connected)

## 🔥 Hot Reload with EAS Build

**Yes, hot reload works!** Since you built a development build (`developmentClient: true`), you can use hot reload:

1. **Start the development server:**
   ```bash
   npx expo start --dev-client
   ```

2. **Connect your device:**
   - Make sure your phone and computer are on the same WiFi network
   - Open the app on your phone
   - Shake your device or press the menu button to open the developer menu
   - Tap "Enter URL manually" and enter the URL shown in your terminal (or scan QR code)

3. **Hot reload will work automatically:**
   - Changes to JavaScript/TypeScript files will reload instantly
   - Changes to native code require a rebuild

## 📱 Next Steps: Connect to Health Connect

### Step 1: Install Health Connect App
1. Open Google Play Store on your Android device
2. Search for "Health Connect" (by Google)
3. Install it if not already installed
4. Open Health Connect and complete initial setup

### Step 2: Grant Permissions in Your App
1. Open the Crystal app on your device
2. Navigate to the **Metrics** tab
3. You should see a button: **"🔗 Connect to Health Connect"**
4. Tap the button
5. Health Connect permission screen will appear
6. **Grant permissions** for the data types you want:
   - Steps
   - Exercise sessions
   - Sleep sessions
   - Hydration
   - Weight
   - Blood Pressure
   - Blood Glucose (if you have a CGM app)

### Step 3: Add Test Data (Optional)
To test with real data, you can:

**Option A: Use Health Connect Toolbox**
1. Install "Health Connect Toolbox" from Play Store
2. Add test data for steps, exercise, sleep, etc.
3. Refresh in your app

**Option B: Connect Health Apps**
1. Open Health Connect app
2. Go to "Data and access"
3. Connect apps like:
   - Google Fit
   - Fitbit
   - Samsung Health
   - Any CGM apps (for glucose data)
4. These apps will sync data to Health Connect

### Step 4: Verify Real Data
1. After granting permissions, the button should change to **"🔄 Refresh from Health Connect"**
2. Tap it to fetch real data
3. Metrics with real data will show **(Health Connect)** in the subtitle
4. Real data will replace mock data where available

## 🐛 Troubleshooting

### "Connect to Health Connect" button doesn't appear
- **Check:** Is Health Connect app installed?
- **Check:** Is your device Android 9+?
- **Solution:** Install Health Connect from Play Store

### Button appears but permissions fail
- **Check:** Health Connect app is up to date
- **Check:** Device has Google Play Services
- **Solution:** Update Health Connect app

### Permissions granted but no data shows
- **Check:** Do you have data in Health Connect?
- **Check:** Are other apps syncing to Health Connect?
- **Solution:** 
  - Use Health Connect Toolbox to add test data
  - Or connect a health app (Google Fit, etc.) and sync data

### Still seeing dummy data
- **This is normal!** The app shows:
  - Real data when available from Health Connect
  - Mock data as fallback when:
    - Health Connect unavailable
    - Permissions not granted
    - No data available for that metric
- **Check:** Look for "(Health Connect)" in metric subtitles - that indicates real data

## 🎯 What to Test

1. ✅ **Permission Flow:** Tap "Connect" → Grant permissions → See refresh button
2. ✅ **Data Fetching:** Tap refresh → See real data appear
3. ✅ **Fallback:** Disable Health Connect → App still works with mock data
4. ✅ **Real-time Updates:** Add data in Health Connect → Refresh in app → See updates
5. ✅ **Multiple Metrics:** Verify steps, exercise, sleep, hydration, weight, BP, glucose

## 📊 Expected Behavior

- **Before connecting:** All metrics show mock data
- **After connecting:** Metrics show real data where available, mock data as fallback
- **Subtitles indicate source:**
  - "Today (Health Connect)" = Real data
  - "Today" = Mock data
- **Glucose status:** Updates based on real glucose readings (low/normal/high)

## 🚀 Development Workflow

1. **Make code changes** in your editor
2. **Save file** → Hot reload happens automatically
3. **Test on device** → See changes instantly
4. **For native changes:** Rebuild with `eas build --platform android --profile development`

## 💡 Tips

- Keep the development server running (`expo start --dev-client`)
- Use Health Connect Toolbox for quick testing
- Check console logs for any errors
- The app gracefully handles missing data - it won't crash

## ✅ Success Indicators

You'll know it's working when:
- ✅ "Connect to Health Connect" button appears
- ✅ Permissions are granted successfully
- ✅ Button changes to "Refresh from Health Connect"
- ✅ Metrics show "(Health Connect)" in subtitles
- ✅ Real data appears (steps, exercise, etc.)
- ✅ Glucose readings update if you have CGM data

Happy testing! 🎉

