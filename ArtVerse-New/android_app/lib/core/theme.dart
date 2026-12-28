import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class ArtVerseColors {
  static const Color bgPrimary = Color(0xFF0B0B0F);
  static const Color bgSecondary = Color(0xFF12121A);
  static const Color bgCard = Color(0xFF1A1A24);
  static const Color bgElevated = Color(0xFF22222D);

  static const Color pinkPrimary = Color(0xFFFF4FA3);
  static const Color pinkSecondary = Color(0xFFF78CCB);
  static const Color pinkAccent = Color(0xFFFF75B8);

  static const Color textPrimary = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFFA1A1AA);
  static const Color textMuted = Color(0xFF71717A);

  static const Color border = Color(0xFF2A2A35);
  static const Color success = Color(0xFF22C55E);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
}

class ArtVerseTheme {
  static ThemeData get darkTheme {
    final base = ThemeData.dark(useMaterial3: true);
    final textTheme = GoogleFonts.manropeTextTheme(base.textTheme).apply(
      bodyColor: ArtVerseColors.textPrimary,
      displayColor: ArtVerseColors.textPrimary,
    );

    return base.copyWith(
      scaffoldBackgroundColor: ArtVerseColors.bgPrimary,
      colorScheme: const ColorScheme.dark(
        primary: ArtVerseColors.pinkPrimary,
        secondary: ArtVerseColors.pinkSecondary,
        surface: ArtVerseColors.bgCard,
        error: ArtVerseColors.error,
        onPrimary: Colors.white,
        onSecondary: Colors.black,
        onSurface: ArtVerseColors.textPrimary,
      ),
      textTheme: textTheme.copyWith(
        headlineLarge: GoogleFonts.plusJakartaSans(
          fontSize: 28,
          fontWeight: FontWeight.w700,
          color: ArtVerseColors.textPrimary,
        ),
        headlineMedium: GoogleFonts.plusJakartaSans(
          fontSize: 22,
          fontWeight: FontWeight.w700,
          color: ArtVerseColors.textPrimary,
        ),
        titleLarge: GoogleFonts.plusJakartaSans(
          fontSize: 18,
          fontWeight: FontWeight.w600,
          color: ArtVerseColors.textPrimary,
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: ArtVerseColors.bgPrimary,
        foregroundColor: ArtVerseColors.textPrimary,
        elevation: 0,
        centerTitle: false,
        surfaceTintColor: Colors.transparent,
      ),
      cardTheme: CardThemeData(
        color: ArtVerseColors.bgCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: ArtVerseColors.border),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: ArtVerseColors.bgSecondary,
        labelStyle: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
        hintStyle: const TextStyle(color: ArtVerseColors.textMuted, fontSize: 14),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: ArtVerseColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: ArtVerseColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: ArtVerseColors.pinkPrimary, width: 1.5),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: ArtVerseColors.pinkPrimary,
          foregroundColor: Colors.white,
          minimumSize: const Size(0, 48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: Colors.white,
          minimumSize: const Size(0, 46),
          side: const BorderSide(color: ArtVerseColors.border),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        ),
      ),
      dividerColor: ArtVerseColors.border,
    );
  }
}
