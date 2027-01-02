import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 1100), () {
      if (!mounted) return;
      final state = context.read<AppState>();
      if (state.currentUser != null) {
        Navigator.pushReplacementNamed(
          context,
          state.currentUser!.role == 'creator' ? '/creator-dashboard' : '/home',
        );
      } else {
        Navigator.pushReplacementNamed(context, '/onboarding');
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: ArtVerseColors.bgPrimary,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 84,
              height: 84,
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: ArtVerseColors.pinkPrimary.withValues(alpha: 0.45)),
              ),
              clipBehavior: Clip.antiAlias,
              child: Image.asset(
                'assets/images/artverse_logo.jpg',
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(height: 18),
            RichText(
              text: const TextSpan(
                style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800, letterSpacing: -0.5),
                children: [
                  TextSpan(text: 'Art', style: TextStyle(color: Colors.white)),
                  TextSpan(text: 'Verse', style: TextStyle(color: ArtVerseColors.pinkPrimary)),
                ],
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Bespoke Creative Marketplace',
              style: TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 28),
            const SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(
                strokeWidth: 2.2,
                color: ArtVerseColors.pinkPrimary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
