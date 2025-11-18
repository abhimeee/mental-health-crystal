# Hot Reload Guide for EAS Development Builds

## Quick Answer

**You DON'T need to rebuild!** Just run:
```bash
npx expo start --dev-client
```

The development build you already have will connect and hot reload automatically.

## How It Works

### ✅ JavaScript/TypeScript Changes (Hot Reload)
- **No rebuild needed**
- Just run `npx expo start --dev-client`
- Changes reload instantly on your device
- Works for:
  - React components
  - TypeScript files
  - Styles
  - Business logic
  - **All the changes we just made!**

### ❌ Native Code Changes (Requires Rebuild)
- **Rebuild required** with `eas build`
- Needed for:
  - Adding new native modules
  - Changing `app.json` plugins
  - Modifying Android/iOS native code
  - Changing `minSdkVersion` or other native config

## Step-by-Step: Hot Reload Setup

### 1. Start the Development Server
```bash
npx expo start --dev-client
```

**Important:** Use `--dev-client` flag (not regular `expo start`)

### 2. Connect Your Device

**Option A: Automatic (Same WiFi)**
- Open the app on your phone
- It should automatically connect if on same WiFi

**Option B: Manual Connection**
- Shake your device or press menu button
- Tap "Enter URL manually"
- Enter the URL shown in terminal (e.g., `exp://192.168.1.100:8081`)

**Option C: QR Code**
- Scan the QR code shown in terminal with your phone's camera

### 3. Make Changes
- Edit any `.tsx`, `.ts`, `.js` file
- Save the file
- **Changes appear instantly on your device!**

## What We Just Changed

All the changes we made are **JavaScript/TypeScript only**:
- ✅ `services/health-connect.ts` - TypeScript service
- ✅ `hooks/use-health-connect.ts` - React hook
- ✅ `app/(tabs)/metrics.tsx` - React component

**No rebuild needed!** Just start the dev server.

## Commands Reference

### Development (Hot Reload)
```bash
# Start dev server for development build
npx expo start --dev-client

# With tunnel (if WiFi issues)
npx expo start --dev-client --tunnel

# Clear cache if issues
npx expo start --dev-client --clear
```

### Rebuild (Only when needed)
```bash
# Development build (for testing)
eas build --platform android --profile development

# Preview build (for testing)
eas build --platform android --profile preview

# Production build (for release)
eas build --platform android --profile production
```

## When to Rebuild

### ✅ DON'T Rebuild For:
- Component changes
- Style changes
- Logic changes
- Adding new screens
- Most code changes

### ❌ DO Rebuild For:
- Adding new native modules (like we did with Health Connect initially)
- Changing `app.json` plugins
- Modifying `android/` or `ios/` folders directly
- Changing native configuration

## Troubleshooting Hot Reload

### Changes not appearing?
1. **Check connection:**
   ```bash
   # Make sure dev server is running
   npx expo start --dev-client
   ```

2. **Reload manually:**
   - Shake device → "Reload"
   - Or press `r` in terminal

3. **Clear cache:**
   ```bash
   npx expo start --dev-client --clear
   ```

### Connection issues?
- **Same WiFi:** Make sure phone and computer on same network
- **Use tunnel:**
  ```bash
  npx expo start --dev-client --tunnel
  ```
- **Firewall:** Check if firewall blocking port 8081

### App not connecting?
- Make sure you're using the **development build** (not Expo Go)
- Check that `developmentClient: true` in `eas.json`
- Try restarting the app

## Current Status

Since you already have a development build installed:
1. ✅ **No rebuild needed** for the changes we just made
2. ✅ Just run `npx expo start --dev-client`
3. ✅ Connect your device
4. ✅ See the Health Connect button appear!

## Quick Start Right Now

```bash
# 1. Start dev server
npx expo start --dev-client

# 2. Open app on phone (should auto-connect)

# 3. Go to Metrics tab - you should see the button or error message!

# 4. Check terminal for [Health Connect] logs
```

That's it! Hot reload will work automatically. 🚀

