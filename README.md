# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## AI Pet Companion Setup

This app includes an AI-powered pet companion that helps diabetic kids manage their condition.

### Option 1: Using Anthropic Claude API (Requires API Key)

1. Get an Anthropic API key from [Anthropic Console](https://console.anthropic.com/)
2. Create a `.env` file in the project root (copy from `.env.example`)
3. Add your API key: `EXPO_PUBLIC_ANTHROPIC_API_KEY=your_key_here`
4. Restart the Expo development server

The app uses Claude 3.5 Haiku for cost efficiency while maintaining quality responses.

### Option 2: Test Mode (No API Key Required)

The app will automatically use enhanced fallback messages when no API key is provided. These messages are:
- Context-aware based on time of day and glucose levels
- Varied and randomized for natural feel
- Supportive and encouraging for diabetic kids
- Include time-based reminders for meals and checks

To force test mode (even with API key), add to `.env`:
```
EXPO_PUBLIC_USE_TEST_MODE=true
```

### Features

The pet will:
- Understand the context of a diabetic child
- Provide time-based nudges and reminders (meal times, insulin checks, etc.)
- Act as a supportive caretaker that's always there
- Adapt messages based on current glucose levels and health metrics
- Use smart fallback messages when API is unavailable

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
