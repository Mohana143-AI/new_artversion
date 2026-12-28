import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';

class CategoriesScreen extends StatelessWidget {
  const CategoriesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Creative Categories')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: state.categories.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (_, idx) {
          final cat = state.categories[idx];
          return InkWell(
            onTap: () => Navigator.pushNamed(context, '/explore', arguments: cat.id),
            borderRadius: BorderRadius.circular(14),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: ArtVerseColors.border),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          cat.accentLabel,
                          style: const TextStyle(color: ArtVerseColors.pinkSecondary, fontSize: 11),
                        ),
                        const SizedBox(height: 4),
                        Text(cat.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                        const SizedBox(height: 4),
                        Text(
                          cat.description,
                          style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        'From ₹${cat.startingBudget}',
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          color: ArtVerseColors.pinkPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Icon(Icons.arrow_forward_ios, size: 14, color: ArtVerseColors.textMuted),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
