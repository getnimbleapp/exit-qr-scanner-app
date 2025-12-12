
## Kiosk Mode

### New Device Configure Steps

1. Activate new Android device
  - Connect to Wi-Fi
  - Use Nimble shared account, not personal
  - Disable Bluetooth
  - Disable Auto-rotate (set Landscape mode, keep Auto for Amazon Fire)
  - Disable battery optimization and auto low power schedule
2. Activate Developer Mode
  - Enable USB Debugging
  - Disable USB File Transfer
  - Plug device to computer with Android Studio installed
3. Install "Fully Kiosk Browser" from apk
```
adb install kiosk/Fully-Kiosk-Browser-v1.53.1.apk
```
4. Disable USB
  - Systems Settings -> Disable USB Debugging & Developer Mode
  - Disable USB File Transfer
    (Plug to computer -> Notification Slider -> Charging this device via USB) 
5. Start "Fully Kiosk Browser" app
  - Set URL to `http://exit.getnimbleapp.com
  - Select "Full Screen Mode", disable Action and Address bars
  - Click "Start Using Fully"
6. Settings (Slide from left edge to open menu)
  - Settings -> Web Content Settings
    - Autoplay Audio: On
    - Enable Camera Capture Upload (both pictures and videos): On
    - Enable Webcam Access: On
    - Exit to previous screen
  - Settings -> Web Browsing Settings
    - Enable Pull to Refresh: On
    - Disable Back Button: Off
    - Enable Tap Sounds: On
    - Exit to previous screen
  - Settings -> Web Auto Reload
    - Auto Reload on Idle: 3600
    - Auto Reload after Page Error: 30
    - Auto Reload on Screen On: On
    - Auto Reload on Network Reconnected: On
    - Exit to previous screen
  - Advanced Web Settings
    - Enable Long Tap: Off
    - Enable Dragging: Off
    - Enable Scrolling: Off
    - Enable Overscroll: Off
    - Default Webview Background Color: FFE2F5DB
    - Exit to previous screen
  - Settings -> Device Management
    - Orientation: Landscape
    - Launch on Boot: On
    - Get Device Admin: On
    - Disable Keyguard (Lock Screen): On
    - Exit from settings (back to nimble scanner page)
    - You will see Permission popup - click OK
    - Select "While Using the App"
    - It shows you "Activate device admin app" screen -> click "Activate"
    - It shows you "Display over other apps" -> select "Fully Kiosk Browser" -> Allowed
  - Settings -> Power Settings
      - Show Battery Warning: 10
      - Exit to previous screen
7. Settings -> Kiosk Mode
  - Enable Kiosk Mode
  - Turn On all "Disable" checkboxes (disable notifications, calls etc)
  - Kiosk Exit Gesture: Fast 5 Taps
  - Kiosk Mode PIN: 3496
  - Exit Kiosk settings (to previous screen)
  - You will see yellow warning -> click on it
  - It shows system "Accessibility" screen
    - Scroll down to "Fully Kiosk Browser" -> Enable it
  - Exit from settings (back to nimble scanner page)
    - You will see Permission popups - ALLOW all of them
    - "Notification access" -> Allow
    - Exit "Notification access" screen and settings (back to nimble scanner page)
    - You will see Permission popup - click OK
    - Display over other apps -> Fully Kiosk Browser -> Allowed
    - Exit settings screen with back button
    - You will see Permission popup - click OK
    - Usage access -> Fully Kiosk Browser -> Allowed
    - Exit settings screen with back button
    - You will see Permission popup - click OK
  - You will see "Switch to Kiosk Mode" popup -> select YES

### Configure using "Import Settings"

1. Go through steps 1-3 from above
2. Upload `kiosk/fully-settings.json` somewhere on device (using email, Android File Transfer or other ways)
3. Go to "Fully Kiosk Browser" -> Settings -> Other Settings Open the file on device -> it will open  and show "Import Settings" popup
  - Use "Import Settings" and select .json you uploaded
  - Use "Get All Runtime Permissions" and pass all dialogs like in steps 6-7 above
4. Settings -> Kiosk Mode -> Enable Kiosk Mode

### Usage

- Use 5-tap & PIN to unlock
- Wi-Fi password can be changed from Fully
- If you exited Kiosk Mode you have then to enable it again
  - Settings -> Kiosk Mode -> Enable Kiosk Mode
  - Back button to exit settings


## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

### Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
