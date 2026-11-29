# AWD Kalakaji Centre Attendance

The teacher app records GPS coordinates at check-in and check-out. During an open shift, the Android app sends a recent location to Express about every 15 seconds when a fix and a network connection are available. Express stores attendance and the latest position in SQLite and pushes changes to the admin dashboard over Socket.IO. The dashboard labels positions older than one minute as last known.

## Start locally

Use Node.js 24 LTS or a newer supported version. From the repository root in PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm.cmd ci
npm.cmd run dev
```

Set your admin email and password in `.env` before starting. They seed the admin on the first run. SQLite data lives in `backend/attendance.sqlite`.

If you changed the credentials in `.env` after the database was created, stop the app and run `npm.cmd run admin:reset` to update the saved admin. Then start the app and sign in again. The command requires a valid email and a password of 8–128 characters.

Run `npm.cmd run dev` from the root for everyday testing. It builds both web apps and serves them and the API on one port. The terminal shows both links and the live logs. When the configured port is busy, the command uses an available port and prints the new links. Use `npm.cmd run dev:watch` when editing the web apps and you want live reload.

1. Open the admin link printed in the terminal (normally [localhost:3000](http://localhost:3000/)). Sign in and add a teacher.
2. Open the teacher link (normally [localhost:3000/teacher/](http://localhost:3000/teacher/)), sign in and grant location access. Check in and leave the page open to see your pin update every 15 seconds when a current fix is available.
3. Check out to stop tracking and remove the pin. The attendance table keeps both sets of coordinates. Map tiles require internet access.

## Install the teacher web app

Open the teacher link in Chrome or Edge on desktop to test installation from localhost. On phones, open the teacher link over HTTPS. Use **Install teacher app** when the browser offers it, or choose **Add to Home Screen** from the browser menu. On an iPhone, open the link in Safari and use **Share → Add to Home Screen**.

Sign in as a teacher, tap **Check-In**, and allow location when prompted. Keep the web app visible during the shift. For locked-screen tracking, use the Android APK.

To host the teacher web app alongside the dashboard, build it with `npm.cmd run build -w mobile-app -- --base=/teacher/` and serve `mobile-app/dist` at `/teacher/` on the HTTPS domain. Leave `VITE_API_URL` empty if that domain already proxies `/api/` to the backend.

The root handles setup and startup. `backend/` contains the API and database, `admin-web/` contains the dashboard, and `mobile-app/` contains the teacher app and its Android project. `apk-releases/` holds the APK served by the dashboard.

## Android APK

Install Android Studio with SDK 36. Set `VITE_ANDROID_API_URL` in the root `.env` to the address reachable from the phone, such as `http://192.168.1.20:3000` for a local debug build. Use the port printed by the startup command. Keep Express running and allow the port through the local firewall if needed.

From the repository root, with Java 21 and the Android SDK configured:

```powershell
npm.cmd run android:sync -w mobile-app
Push-Location mobile-app/android
.\gradlew.bat assembleDebug
Pop-Location
Copy-Item mobile-app/android/app/build/outputs/apk/debug/app-debug.apk apk-releases/attendance.apk
```

The dashboard enables **Download APK** when that file is present. The server URL is built into the APK, so rebuild and reinstall if the address changes. Use an HTTPS server URL for a signed release APK.

On Android, allow precise location and enable notifications to see tracking status. Check in with the activity visible. The Android foreground service keeps tracking when minimized or locked. Network outages can interrupt delivery. Reopen the app and tap **Resume tracking** if Android stopped the service. The browser app tracks only while its page is open.

To verify on a phone, check in outdoors, confirm the dashboard shows a live pin, then lock the screen and move. Confirm the pin and timestamp continue to update. Open the app and check out, then confirm the pin disappears and the dashboard shows both attendance coordinates.

