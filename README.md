# Hostel Management Companion (React Native)

Modern React Native app that digitizes hostel administration. It ships role‑based dashboards for **admins** (student roster & log management), **watchmen** (entry/exit capture), and **students** (personal log history and profile). A shared API/context layer handles authentication, state persistence, and secure communication with the Flask backend.

---

## Features
- **Multi-role auth**: Distinct login flows for admin, watchman, and student accounts with `AsyncStorage` session persistence.
- **Student lifecycle tools**: Add/edit/delete students with profile media uploads plus fallback handling when backend list endpoints fail.
- **Real-time movement logs**: Watchmen can search residents, record entry/exit events, tag status (on time/late/manual), and leave remarks.
- **Student self-service**: Personalized dashboard summarizing daily totals, recent movements, and quick access to the full logbook.
- **Adaptive theming**: Light/dark/system themes remembered across launches via `ThemeContext`.

---

## Tech Stack
- React Native `0.80.1`, React `19`
- React Navigation (native stack)
- React Native Paper + NativeWind/Tailwind styling
- Axios for API calls, AsyncStorage for persistence
- Jest + React Test Renderer for unit tests

---

## Repository Layout

```
App.js                         # Entry point that wires providers
src/
  Context/
    Context.js                 # API + auth context
    ThemeContext.js            # Theme persistence
  Screen/
    Admin/                     # Admin dashboards & student CRUD
    Student/                   # Student home + log views
    Watchman/                  # Entry/exit recording UI
  main-navigator/              # Navigation + theming wrappers
assets/                        # Images, fonts
utils/                         # Shared helpers/constants
```

---

## Prerequisites
- Node.js ≥ 18 (use the LTS build for best results)
- npm ≥ 9 or Yarn ≥ 1.22
- Watchman (macOS) for faster reloads
- Java 17 + Android Studio (for Android builds/emulator)
- Xcode 16+ (macOS only, required for iOS builds/simulator)
- React Native CLI (`npx react-native` will download it on demand)

> **Backend note:** All API endpoints are read from `baseIp` (`src/Context/Context.js`, default `http://10.128.168.107:3000`). Update this constant or expose it via env handling before running against a different server.

---

## Setup

1. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```
2. (Android) Accept required SDK licenses through Android Studio or:
   ```bash
   yes | "$ANDROID_HOME/tools/bin/sdkmanager" --licenses
   ```
3. (iOS on macOS) Install pods:
   ```bash
   cd ios && bundle install && bundle exec pod install && cd ..
   ```
4. Start Metro (required before launching any build):
   ```bash
   npm start
   ```

---

## Running the App

### Windows (Android only)
1. Connect an Android device with USB debugging enabled **or** boot an Android Emulator from Android Studio.
2. In a new terminal (Metro already running), execute:
   ```bash
   npx react-native run-android
   ```
3. The CLI compiles the Java/Kotlin sources, installs the APK, then attaches Metro for live reload.

### macOS
#### Android
```bash
npx react-native run-android
```

#### iOS (Simulator or device)
```bash
npx react-native run-ios              # launches default simulator
# or target a specific simulator
npx react-native run-ios --simulator "iPhone 16"
```
If you prefer Xcode, open `ios/HostelApp.xcworkspace`, choose a scheme, and press **Run**.

---

## Environment Tips
- Keep Metro running (`npm start`) for fast refresh.
- Use `npm run lint` before committing to catch style or logic issues flagged by ESLint.
- Run tests with `npm test`.
- When editing API URLs or credentials, restart Metro and rebuild native targets to ensure the changes propagate.

---

## Troubleshooting
- **Stuck at blank screen:** Make sure the backend is reachable at the configured `baseIp`. Watch the Metro console for JS exceptions.
- **Android build fails:** Verify ANDROID_HOME, Java version (17), and emulator/device connectivity via `adb devices`.
- **iOS build errors:** Run `pod install` after dependency changes and clean DerivedData from Xcode if the build cache corrupts.
- **Permission denied for Gradle wrapper (Windows/macOS/Linux):** Some machines clone the repo without execute bits set. Fix once with:
  ```bash
  chmod +x android/gradlew
  ```
- **Need a fresh Gradle state:** Run the wrapper clean task from the `android` dir, then return:
  ```bash
  cd android
  ./gradlew clean
  cd ..
  ```

---

Happy hacking! Open issues or improvements are welcome—feel free to extend the role-based flows, add CI, or integrate OTA updates.
