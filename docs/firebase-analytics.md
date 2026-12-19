# Firebase Analytics

The app records React Navigation screen names and successful `booking_created`, `booking_cancelled`, `login_completed`, `signup_completed`, `driver_trip_accepted`, `driver_trip_started`, and `driver_trip_completed` events. `app_role` is `customer` or `driver` and is cleared on sign-out. No route parameters, account identifiers, shipment IDs, contact details, addresses, OTPs, or notes are included in these custom events.

Firebase also collects its own automatic events, including engagement and sessions. Counts are analytics measurements, not an accounting ledger: network delivery, installations, retries and reporting rules can affect them. Use the backend for authoritative trip and payment totals.

## Setup and verification

1. Enable Google Analytics for the Firebase project associated with `android/app/google-services.json`, and confirm access to its linked Analytics property. Rebuild and install the Android app after adding native Firebase configuration changes.
2. With a development device connected, enable debugging with `adb shell setprop debug.firebase.analytics.app com.kalanabhaMobile`, open the app and use a screen or complete an action. Check **Analytics > DebugView** in Firebase. Disable debugging afterward with `adb shell setprop debug.firebase.analytics.app .none.`
3. View daily active users and engagement in Firebase Analytics or the linked Google Analytics reports; use Realtime for recent activity. Standard reports can take 24–48 hours to process data. Register `app_role` as a user-scoped custom dimension in Analytics if role comparisons are needed.
4. iOS needs the matching Firebase iOS app configuration (`GoogleService-Info.plist` in the Xcode target), native Firebase initialization, and CocoaPods installation before analytics can work there. No iOS Firebase configuration file was present when this was written.

The Android configuration file and the console connection must match the application ID. This repository cannot verify console settings or received events without access to the Firebase project and an installed app.
