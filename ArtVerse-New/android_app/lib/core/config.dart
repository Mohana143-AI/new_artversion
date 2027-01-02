class ArtVerseConfig {
  static const String projectId = 'artverse-7a5a3';
  static const String firestoreDatabaseId = 'ai-studio-69f9d524-a681-4c5c-96ce-90a9b82bca01';
  static const String adminEmail = 'mohanaj2006@gmail.com';
  // Public Web OAuth Client ID (used as serverClientId for Android native Google Sign-In)
  static const String googleWebClientId =
      '873181822776-dndqcohhb0act5cq7etbv232hksuo2lh.apps.googleusercontent.com';

  // Override at build time using:
  // flutter build apk --dart-define=ARTVERSE_API_URL=https://your-node-backend.onrender.com
  static const String defaultApiBaseUrl = String.fromEnvironment(
    'ARTVERSE_API_URL',
    defaultValue: 'https://new-artversion.onrender.com',
  );
}
