# Quick Fix for Hot Reload

## Issue
You're running `expo start` but need `expo start --dev-client` for development builds.

## Fix Right Now

### Step 1: Stop Current Server
In your terminal where `expo start` is running:
- Press `Ctrl+C` to stop it

### Step 2: Start with Dev Client Flag
```bash
npx expo start --dev-client
```

**Important:** Must include `--dev-client` flag!

### Step 3: Connect Your Device
1. Open the app on your phone
2. It should auto-connect (same WiFi)
3. Or shake device → "Enter URL manually" → enter URL from terminal

### Step 4: Test Hot Reload
1. Make a small change (e.g., change text in metrics.tsx)
2. Save the file
3. Should reload automatically within 1-2 seconds

## If Still Not Working

### Option A: Clear Cache
```bash
npx expo start --dev-client --clear
```

### Option B: Use Tunnel (If WiFi Issues)
```bash
npx expo start --dev-client --tunnel
```

### Option C: Manual Reload
- Shake device → Tap "Reload"
- Or press `r` in terminal

## Verify It's Working

When you save a file, you should see in terminal:
```
Bundling JavaScript...
```

And the app should reload automatically.

## Common Mistakes

❌ `npx expo start` - Wrong (for Expo Go)
✅ `npx expo start --dev-client` - Correct (for dev builds)

Make sure you're using the `--dev-client` flag!

