import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class ArtworkDetailsScreen extends StatelessWidget {
  final ArtworkModel artwork;
  const ArtworkDetailsScreen({super.key, required this.artwork});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final saved = state.wishlistArtworkIds.contains(artwork.id);
    final creator = state.creators.where((c) => c.id == artwork.creatorId).firstOrNull;

    return Scaffold(
      appBar: AppBar(
        title: Text(artwork.title),
        actions: [
          IconButton(
            icon: Icon(
              saved ? Icons.favorite : Icons.favorite_border,
              color: saved ? ArtVerseColors.pinkPrimary : Colors.white,
            ),
            onPressed: () => state.toggleWishlist('artwork', artwork.id),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(14),
            child: AspectRatio(
              aspectRatio: 4 / 3,
              child: ArtVerseNetworkImage(
                url: artwork.imageUrl,
                title: artwork.title,
                categoryId: artwork.categoryId,
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            '${artwork.categoryName} · ${artwork.style}',
            style: const TextStyle(color: ArtVerseColors.pinkSecondary, fontSize: 12),
          ),
          const SizedBox(height: 6),
          Text(artwork.title, style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          if (creator != null)
            InkWell(
              onTap: () => Navigator.pushNamed(context, '/creator-profile', arguments: creator),
              child: Row(
                children: [
                  Text(
                    'By ${creator.displayName}',
                    style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 14),
                  ),
                  if (creator.isVerified) ...[
                    const SizedBox(width: 6),
                    const Icon(Icons.verified, color: ArtVerseColors.pinkPrimary, size: 16),
                  ],
                ],
              ),
            ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: ArtVerseColors.bgCard,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: ArtVerseColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '₹${artwork.price}',
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 8),
                Text(
                  artwork.description,
                  style: const TextStyle(color: ArtVerseColors.textSecondary, height: 1.5),
                ),
                const Divider(height: 24),
                _specRow('Medium', artwork.medium),
                _specRow('Dimensions', artwork.dimensions),
                _specRow('Avg Turnaround', '${artwork.deliveryDays} days'),
              ],
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () => Navigator.pushNamed(
                context,
                '/custom-request',
                arguments: creator,
              ),
              child: const Text('Request Custom Commission'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _specRow(String k, String v) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(k, style: const TextStyle(color: ArtVerseColors.textMuted, fontSize: 13)),
            Text(v, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
          ],
        ),
      );
}
