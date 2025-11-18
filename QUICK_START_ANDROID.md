# Quick Start: Running on Android

## The Problem
You're seeing this error because **Expo Go** doesn't support native modules like `react-native-health-connect`. 

**Expo Go** = Pre-built app from Play Store (can't add custom native code)  
**Development Build** = Custom build of YOUR app (includes your native modules)

## Solution: Use a Development Build

You have two options:

---

## Option 1: EAS Build (Easiest - Recommended) ⭐

**Best for:** Quick testing, no local setup needed

### Steps:

1. **Make sure you're logged into EAS:**
   ```bash
   eas login
   ```

2. **Build a development build:**
   ```bash
   eas build --platform android --profile development
   ```
   
   This will:
   - Build your app in the cloud (takes ~10-15 minutes)
   - Include all native modules (including Health Connect)
   - Generate an APK you can install

3. **Install on your device:**
   - After build completes, EAS will give you a download link
   - Download the APK to your Android device
   - Install it (you may need to enable "Install from unknown sources")
   - OR use: `eas build:run -p android` to install automatically

4. **Start the dev server:**
   ```bash
   npx expo start --dev-client
   ```
   
   The `--dev-client` flag tells Expo to connect to your development build instead of Expo Go.

5. **Open the app on your device:**
   - Open the development build app you just installed
   - It will automatically connect to your dev server
   - You'll see your app with hot reload!

**Note:** The first build takes time, but subsequent builds are faster.

---

## Option 2: Local Build (Faster Iteration)

**Best for:** Frequent development, faster rebuilds

### Prerequisites:
- Android Studio installed
- Android SDK configured
- Android device connected via USB (or emulator running)

### Steps:

1. **Check if Android SDK is set up:**
   ```bash
   echo $ANDROID_HOME
   adb devices
   ```
   
   If these don't work, see `ANDROID_SETUP.md` for setup instructions.

2. **Build and run on device:**
   ```bash
   npx expo run:android
   ```
   
   This will:
   - Build the native Android app locally
   - Install it on your connected device/emulator
   - Start the Metro bundler
   - Launch the app

3. **For subsequent runs:**
   ```bash
   npx expo start --dev-client
   ```
   
   Then open the app on your device (it will auto-connect).

---

## How to Tell Which One You're Using

### ❌ Expo Go (Won't Work for Health Connect):
- App icon says "Expo Go"
- Downloaded from Play Store
- Shows error about native modules

### ✅ Development Build (Will Work):
- App icon is your app's icon
- Installed via APK or `expo run:android`
- Native modules work correctly

---

## Testing Health Connect

Once you have a development build running:

1. **Open your app** on Android device
2. **Go to Metrics tab**
3. **Look for "Connect to Health Connect" button**
4. **Tap it** - should show permission dialog
5. **Grant permissions** in Health Connect
6. **Data should appear** with "(Health Connect)" labels

---

## Quick Commands Reference

```bash
# Build development build (EAS)
eas build --platform android --profile development

# Run locally (if Android Studio is set up)
npx expo run:android

# Start dev server for development build
npx expo start --dev-client

# Start dev server for Expo Go (won't work for Health Connect)
npx expo start
```

---

## Troubleshooting

### "Native module not available" error:
- ✅ Make sure you're using a development build (not Expo Go)
- ✅ Rebuild the app after adding native modules
- ✅ Check that Health Connect app is installed on device

### Build fails:
- Check `eas.json` configuration
- Make sure `app.json` has the Health Connect plugin
- Try: `eas build --platform android --profile development --clear-cache`

### App won't connect to dev server:
- Make sure device and computer are on same WiFi
- Check firewall settings
- Try: `npx expo start --dev-client --tunnel`

---

## Summary

**For Health Connect to work:**
1. Build a development build (EAS or local)
2. Install it on your Android device
3. Use `npx expo start --dev-client` to run the dev server
4. Open the development build app (not Expo Go)

The error you're seeing is normal if you're using Expo Go - just switch to a development build!

