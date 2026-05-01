# Residenta Mobile

React Native mobile app for the Residenta platform.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npx expo start
```

3. Run on your device:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your device

## Configuration

Update the API URL in `src/api/client.ts`:

```typescript
const API_BASE_URL = "http://YOUR_IP:3000";
```

For iOS simulator: `http://localhost:3000`
For Android emulator: `http://10.0.2.2:3000`
For physical device: `http://YOUR_LOCAL_IP:3000`

## Project Structure

```
src/
├── api/          # API client and React Query hooks
├── navigation/   # React Navigation setup
├── screens/      # Screen components
├── store/        # Zustand state management
├── theme/        # Theme configuration
└── types/        # TypeScript types
```

## Features (Phase 1)

- ✅ Authentication (Register, Login, Me)
- ✅ Protected navigation
- ✅ Dark theme with NativeWind
- ⏳ Placeholder screens for future features
