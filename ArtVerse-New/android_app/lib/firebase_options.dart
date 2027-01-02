import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart' show defaultTargetPlatform, TargetPlatform;

/// Firebase options bound to existing project `artverse-7a5a3`.
/// Note: For Android native Google Sign-In, register SHA-1 in Firebase Console
/// or run `flutterfire configure --project=artverse-7a5a3` to generate Android-specific appId.
class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      default:
        return android;
    }
  }

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyAZXjUbJkbYZNeqtNGixxz-dUJCoOXSr4M',
    appId: '1:873181822776:web:1f36d3e5894be039328bcd',
    messagingSenderId: '873181822776',
    projectId: 'artverse-7a5a3',
    authDomain: 'artverse-7a5a3.firebaseapp.com',
    storageBucket: 'artverse-7a5a3.firebasestorage.app',
  );
}
