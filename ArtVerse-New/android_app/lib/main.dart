import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme.dart';
import 'firebase_options.dart';
import 'models/artverse_models.dart';
import 'providers/app_state.dart';
import 'screens/artwork_details_screen.dart';
import 'screens/categories_screen.dart';
import 'screens/creator_dashboard_screen.dart';
import 'screens/creator_profile_screen.dart';
import 'screens/custom_requests_screen.dart';
import 'screens/customer_home_screen.dart';
import 'screens/explore_screen.dart';
import 'screens/login_screen.dart';
import 'screens/notifications_screen.dart';
import 'screens/onboarding_screen.dart';
import 'screens/order_tracking_screen.dart';
import 'screens/orders_screen.dart';
import 'screens/payment_screen.dart';
import 'screens/quotations_screen.dart';
import 'screens/settings_screen.dart';
import 'screens/signup_screen.dart';
import 'screens/splash_screen.dart';
import 'screens/wishlist_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(
    ChangeNotifierProvider(
      create: (_) => AppState(),
      child: const ArtVerseApp(),
    ),
  );
}

class ArtVerseApp extends StatelessWidget {
  const ArtVerseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ArtVerse',
      debugShowCheckedModeBanner: false,
      theme: ArtVerseTheme.darkTheme,
      initialRoute: '/splash',
      onGenerateRoute: (settings) {
        switch (settings.name) {
          case '/splash':
            return MaterialPageRoute(builder: (_) => const SplashScreen());
          case '/onboarding':
            return MaterialPageRoute(builder: (_) => const OnboardingScreen());
          case '/login':
            return MaterialPageRoute(builder: (_) => const LoginScreen());
          case '/signup':
            return MaterialPageRoute(builder: (_) => const SignupScreen());
          case '/home':
            return MaterialPageRoute(builder: (_) => const CustomerHomeScreen());
          case '/creator-dashboard':
            return MaterialPageRoute(builder: (_) => const CreatorDashboardScreen());
          case '/explore':
            return MaterialPageRoute(
              builder: (_) => ExploreScreen(initialCategoryId: settings.arguments as String?),
            );
          case '/categories':
            return MaterialPageRoute(builder: (_) => const CategoriesScreen());
          case '/artwork-details':
            return MaterialPageRoute(
              builder: (_) => ArtworkDetailsScreen(artwork: settings.arguments as ArtworkModel),
            );
          case '/creator-profile':
            return MaterialPageRoute(
              builder: (_) => CreatorProfileScreen(creator: settings.arguments as CreatorProfileModel),
            );
          case '/wishlist':
            return MaterialPageRoute(builder: (_) => const WishlistScreen());
          case '/custom-request':
            return MaterialPageRoute(
              builder: (_) => CustomRequestsScreen(
                preselectedCreator: settings.arguments as CreatorProfileModel?,
              ),
            );
          case '/quotations':
            return MaterialPageRoute(builder: (_) => const QuotationsScreen());
          case '/payment':
            return MaterialPageRoute(
              builder: (_) => PaymentScreen(quotation: settings.arguments as QuotationModel),
            );
          case '/orders':
            return MaterialPageRoute(builder: (_) => const OrdersScreen());
          case '/notifications':
            return MaterialPageRoute(builder: (_) => const NotificationsScreen());
          case '/order-tracking':
            return MaterialPageRoute(
              builder: (_) => OrderTrackingScreen(order: settings.arguments as OrderModel),
            );
          case '/settings':
            return MaterialPageRoute(builder: (_) => const SettingsScreen());
          default:
            return MaterialPageRoute(builder: (_) => const SplashScreen());
        }
      },
    );
  }
}
