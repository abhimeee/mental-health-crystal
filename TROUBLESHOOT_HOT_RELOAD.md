# Troubleshooting Hot Reload

## Quick Fixes

### 1. Make Sure You're Using the Right Command
```bash
# ✅ CORRECT - for development builds
npx expo start --dev-client

# ❌ WRONG - this is for Expo Go
npx expo start
```

### 2. Check Connection Status
In your terminal, you should see:
- ✅ "Metro waiting on..."
- ✅ "DevTools is running at..."
- ✅ Connection status for your device

### 3. Force Reload
**In the app:**
- Shake your device
- Tap "Reload" in the developer menu

**Or in terminal:**
- Press `r` to reload
- Press `m` to toggle menu

### 4. Check Device Connection
Make sure:
- ✅ Phone and computer on same WiFi
- ✅ App is open and connected
- ✅ No firewall blocking port 8081

### 5. Clear Cache and Restart
```bash
# Stop current server (Ctrl+C)
# Then:
npx expo start --dev-client --clear
```

### 6. Use Tunnel Mode (If WiFi Issues)
```bash
npx expo start --dev-client --tunnel
```

## Step-by-Step Debugging

### Step 1: Verify Dev Server is Running
```bash
npx expo start --dev-client
```

You should see:
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

### Step 2: Check App Connection
- Open the app on your phone
- Shake device → Check if "Reload" option appears
- If menu doesn't appear, app might not be connected

### Step 3: Manual Connection
If auto-connect fails:
1. Shake device → "Enter URL manually"
2. Enter the URL from terminal (e.g., `exp://192.168.1.100:8081`)
3. Or scan QR code

### Step 4: Verify Changes Are Being Detected
- Make a small change (like changing text)
- Save the file
- Check terminal - should show "Bundling..." or "Reloading..."
- If nothing happens, Metro might not be watching files

### Step 5: Check for Errors
Look in terminal for:
- ❌ Connection errors
- ❌ Bundling errors
- ❌ Metro errors

## Common Issues

### Issue: "Metro bundler failed to start"
**Fix:**
```bash
# Kill any existing Metro processes
killall node
# Or find and kill:
lsof -ti:8081 | xargs kill

# Then restart
npx expo start --dev-client --clear
```

### Issue: "Unable to connect to Metro"
**Fix:**
- Check WiFi connection
- Try tunnel mode: `npx expo start --dev-client --tunnel`
- Check firewall settings
- Try different network

### Issue: "Changes not appearing"
**Fix:**
1. Make sure you saved the file
2. Check terminal for bundling status
3. Manually reload: Shake device → Reload
4. Clear cache: `npx expo start --dev-client --clear`

### Issue: "App shows 'Unable to connect'"
**Fix:**
- Make sure you're using development build (not Expo Go)
- Check that `developmentClient: true` in eas.json
- Rebuild if needed: `eas build --platform android --profile development`

## Verify Your Setup

### Check eas.json
```json
{
  "build": {
    "development": {
      "developmentClient": true,  // ← Must be true
      "distribution": "internal"
    }
  }
}
```

### Check You're Using Development Build
- ✅ App should show "Development Build" somewhere
- ✅ Developer menu should work (shake device)
- ❌ If using Expo Go, hot reload won't work with native modules

## Still Not Working?

### Nuclear Option: Full Reset
```bash
# 1. Stop everything
# Ctrl+C to stop Metro

# 2. Clear all caches
rm -rf node_modules/.cache
rm -rf .expo
npx expo start --dev-client --clear

# 3. If still not working, rebuild
eas build --platform android --profile development
```

### Check Logs
```bash
# Run with verbose logging
npx expo start --dev-client --verbose

# Check device logs (if connected via USB)
adb logcat | grep -i "expo\|metro\|react"
```

## Quick Test

Try this to verify hot reload:
1. Open `app/(tabs)/metrics.tsx`
2. Change the header text (line ~334):
   ```tsx
   <ThemedText style={styles.headerTitle} type="title">
     Your Health Metrics TEST
   </ThemedText>
   ```
3. Save the file
4. **Should reload instantly** - if not, there's a connection issue

## Expected Behavior

When working correctly:
- ✅ Save file → Terminal shows "Bundling..."
- ✅ App automatically reloads (or shows reload prompt)
- ✅ Changes appear within 1-2 seconds
- ✅ No need to manually reload

If this isn't happening, follow the steps above!

