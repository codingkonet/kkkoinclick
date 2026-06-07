# 📱 KoinCLICK for Android (Capacitor)

The Android app is a [Capacitor](https://capacitorjs.com) native shell that
loads the KoinCLICK web app. Because the app is full-stack (Express API +
Supabase auth), the shell points at your **running server**, so all routing,
the REST API, and login work exactly like the website — no code rewrite.

- **App ID:** `com.koinclick.app`
- **App name:** KoinCLICK
- **Native project:** [`android/`](android/) (standard Gradle / Android Studio project)
- **Config:** [`capacitor.config.json`](capacitor.config.json)

---

## Prerequisites (one-time)

You need a Java JDK + the Android SDK. The easiest way is to install
**[Android Studio](https://developer.android.com/studio)** — it bundles the
JDK, the Android SDK, and Gradle. (None of these are installed yet on this PC,
which is why the `.apk` hasn't been compiled here.)

After installing Android Studio, open it once so it downloads the SDK.

---

## Run mode A — Dev (app talks to your PC over Wi‑Fi) ✅ already configured

`capacitor.config.json` is set to your PC's LAN address:

```json
"server": { "url": "http://192.168.100.44:4000", "cleartext": true }
```

1. **Start the server** on your PC and make sure it's configured with Supabase:
   ```powershell
   cd C:\Users\ACH\KoinCLICK
   npm start
   ```
2. **Allow the port through Windows Firewall** (first time only), so your phone
   can reach it:
   ```powershell
   New-NetFirewallRule -DisplayName "KoinCLICK 4000" -Direction Inbound -Protocol TCP -LocalPort 4000 -Action Allow
   ```
3. Put your **phone on the same Wi‑Fi** as the PC.
4. Build & run (below). The app opens the KoinCLICK landing/login served from your PC.

> Using the Android **emulator** instead of a real phone? The emulator can't see
> `192.168.x.x`; change the URL to `http://10.0.2.2:4000` (that's the emulator's
> alias for your PC's localhost) and run `npm run android:sync`.

## Run mode B — Production (recommended for a real release)

Host KoinCLICK somewhere with **HTTPS** (Render, Railway, Fly.io, a VPS, etc.),
then edit `capacitor.config.json`:

```json
"server": { "url": "https://your-koinclick-domain.com" }
```
You can drop the `cleartext`/`androidScheme` lines once you're on https.
Then `npm run android:sync`.

---

## Build the APK

### Option 1 — Android Studio (easiest)
```powershell
npm run android:open      # opens the android/ project in Android Studio
```
Then press **Run ▶** to install on a connected device/emulator, or use
**Build → Build Bundle(s) / APK(s) → Build APK(s)** to produce an installable APK.

### Option 2 — Command line
With the Android SDK installed and `ANDROID_HOME` set:
```powershell
npm run android:apk
```
The debug APK is written to:
```
android\app\build\outputs\apk\debug\app-debug.apk
```
Copy it to your phone and install (enable "Install unknown apps").

For a signed **release** APK/AAB, see Capacitor's
[signing guide](https://capacitorjs.com/docs/android/deploying-to-google-play).

---

## After changing things

| You changed…                    | Run                          |
|---------------------------------|------------------------------|
| `capacitor.config.json`         | `npm run android:sync`       |
| Web files (only in Run mode A/B)| nothing — loaded live from server |
| Added a Capacitor plugin        | `npm run android:sync`       |

## App icon (optional)

The launcher icon is currently Capacitor's default. To use a custom KoinCLICK
icon, drop a 1024×1024 PNG at `resources/icon.png` and run:
```powershell
npm i -D @capacitor/assets
npx @capacitor/assets generate --android
```
