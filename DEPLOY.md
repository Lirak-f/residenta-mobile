# Deployment Guide

This app is deployed via [EAS (Expo Application Services)](https://expo.dev).

## Prerequisites

- EAS CLI installed: `npm install -g eas-cli`
- Logged in: `eas login`
- Apple Developer account connected to EAS

## Commands

### iOS only (TestFlight)
```bash
npm run deploy:ios
```

### Android only (Google Play)
```bash
npm run deploy:android
```

### Both platforms
```bash
npm run deploy
```

The `--auto-submit` flag automatically submits to TestFlight (iOS) and Google Play (Android) once the build finishes.

## What happens

1. EAS builds the app on Expo's cloud servers
2. `.env.production` is loaded — `EXPO_PUBLIC_API_URL` is bundled into the app
3. Build number is auto-incremented (configured in `eas.json`)
4. The build is submitted to TestFlight / Google Play for review

## Monitoring builds

Track build progress at [expo.dev](https://expo.dev) or in the terminal output.
