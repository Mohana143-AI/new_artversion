import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class CategoriesScreen extends StatelessWidget {
  const CategoriesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Browse Categories')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: state.categories.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (_, idx) {
          final cat = state.categories[idx];
          final thumbAsset = resolveArtVerseAsset(categoryId: cat.id, title: cat.name);
          return InkWell(
            onTap: () => Navigator.pushNamed(context, '/explore', arguments: cat.id),
            borderRadius: BorderRadius.circular(14),
            child: Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: ArtVerseColors.border),
              ),
              child: Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: Image.asset(
                      thumbAsset,
                      width: 68,
                      height: 68,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          cat.name,
                          style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          cat.description,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'From ₹${cat.startingBudget}',
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            color: ArtVerseColors.pinkPrimary,
                            fontSize: 12.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Icon(Icons.chevron_right, size: 20, color: ArtVerseColors.textMuted),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
