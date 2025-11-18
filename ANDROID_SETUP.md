# Android Setup Guide

## Issue
Android SDK is not installed or configured. You need either:
1. **EAS Build** (cloud builds - recommended for quick testing)
2. **Local Android Studio** (for local development)

## Option 1: Use EAS Build (Easiest - No Local Setup Required)

### Steps:
1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```

2. Login to Expo:
   ```bash
   eas login
   ```

3. Configure EAS Build:
   ```bash
   eas build:configure
   ```

4. Build for Android (development build):
   ```bash
   eas build --platform android --profile development
   ```

5. Install on device:
   - EAS will provide a download link
   - Download the APK and install on your Android device
   - Or use: `eas build:run -p android`

**Pros:** No local Android setup needed  
**Cons:** Requires Expo account, builds take a few minutes

## Option 2: Install Android Studio (For Local Development)

### Steps:

1. **Install Android Studio:**
   - Download from: https://developer.android.com/studio
   - Install following the wizard
   - Make sure to install:
     - Android SDK
     - Android SDK Platform
     - Android Virtual Device (optional, for emulator)

2. **Set Environment Variables:**
   
   Add to your `~/.zshrc` file:
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   export PATH=$PATH:$ANDROID_HOME/tools
   export PATH=$PATH:$ANDROID_HOME/tools/bin
   ```

   Then reload:
   ```bash
   source ~/.zshrc
   ```

3. **Verify Installation:**
   ```bash
   echo $ANDROID_HOME
   adb version
   ```

4. **Connect Android Device:**
   - Enable Developer Options on your Android device
   - Enable USB Debugging
   - Connect via USB
   - Verify: `adb devices`

5. **Run the App:**
   ```bash
   npx expo run:android
   ```

**Pros:** Faster iteration, full control  
**Cons:** Requires 5-10GB disk space, longer initial setup

## Quick Test (Without Building)

For now, you can test most of the app functionality using Expo Go, but Health Connect requires a development build because it uses native modules.

### Test Health Connect Integration:
1. Use EAS Build (Option 1) - recommended
2. Or set up Android Studio (Option 2) if you want local development

## Troubleshooting

### If ANDROID_HOME is set but still not working:
```bash
# Check actual SDK location (may be different)
ls ~/Library/Android/sdk
# Or check Android Studio's SDK location:
# Android Studio → Preferences → Appearance & Behavior → System Settings → Android SDK
# Look at "Android SDK Location"

# Update ANDROID_HOME accordingly
export ANDROID_HOME=/actual/path/to/sdk
```

### If adb is not found:
```bash
# Make sure platform-tools is installed in Android Studio
# Then verify path:
ls $ANDROID_HOME/platform-tools/adb
```

## Recommendation

For testing Health Connect integration, **use EAS Build** (Option 1) as it's the fastest way to get a development build without setting up Android Studio.

