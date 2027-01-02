import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class CreatorProfileScreen extends StatelessWidget {
  final CreatorProfileModel creator;
  const CreatorProfileScreen({super.key, required this.creator});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final saved = state.wishlistCreatorIds.contains(creator.id);
    final portfolio = state.artworks.where((a) => a.creatorId == creator.id).toList();
    final creatorReviews = state.reviews.where((r) => r.creatorId == creator.id && !r.isModerated).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(creator.displayName),
        actions: [
          IconButton(
            icon: Icon(
              saved ? Icons.favorite : Icons.favorite_border,
              color: saved ? ArtVerseColors.pinkPrimary : Colors.white,
            ),
            onPressed: () => state.toggleWishlist('creator', creator.id),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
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
                Row(
                  children: [
                    CircleAvatar(
                      radius: 28,
                      backgroundColor: ArtVerseColors.bgElevated,
                      child: Text(
                        creator.displayName.isNotEmpty ? creator.displayName[0] : 'A',
                        style: const TextStyle(
                          color: ArtVerseColors.pinkPrimary,
                          fontSize: 22,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Flexible(
                                child: Text(
                                  creator.displayName,
                                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                                ),
                              ),
                              if (creator.isVerified) ...[
                                const SizedBox(width: 6),
                                const Icon(Icons.verified, color: ArtVerseColors.pinkPrimary, size: 17),
                              ],
                            ],
                          ),
                          Text(
                            creator.specialty,
                            style: const TextStyle(color: ArtVerseColors.pinkSecondary, fontSize: 12),
                          ),
                          Text(
                            '★ ${creator.ratingAvg.toStringAsFixed(1)} · ${creator.completedOrders} orders · ${creator.location}',
                            style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Text(creator.bio, style: const TextStyle(color: ArtVerseColors.textSecondary, height: 1.5)),
                const SizedBox(height: 14),
                Text(
                  'Commission Range: ₹${creator.minBudget} – ₹${creator.maxBudget}',
                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => Navigator.pushNamed(
                      context,
                      '/custom-request',
                      arguments: creator,
                    ),
                    child: const Text('Request Custom Project'),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 22),
          Text('Portfolio (${portfolio.length})', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          if (portfolio.isEmpty)
            const EmptyStateView(
              title: 'Portfolio coming soon',
              subtitle: 'You can still send a custom commission brief to this creator.',
            )
          else
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: portfolio.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 0.72,
              ),
              itemBuilder: (_, idx) {
                final art = portfolio[idx];
                return ArtworkCardWidget(
                  artwork: art,
                  saved: state.wishlistArtworkIds.contains(art.id),
                  onTap: () => Navigator.pushNamed(context, '/artwork-details', arguments: art),
                  onToggleSave: () => state.toggleWishlist('artwork', art.id),
                );
              },
            ),
          if (creatorReviews.isNotEmpty) ...[
            const SizedBox(height: 22),
            Text('Verified Reviews (${creatorReviews.length})',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            ...creatorReviews.map(
              (r) => Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: ArtVerseColors.bgCard,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: ArtVerseColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(r.customerName, style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text('${r.rating}.0 ★', style: const TextStyle(color: ArtVerseColors.pinkPrimary)),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(r.comment, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13)),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
