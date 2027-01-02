import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class WishlistScreen extends StatelessWidget {
  const WishlistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final savedArtworks =
        state.artworks.where((a) => state.wishlistArtworkIds.contains(a.id)).toList();
    final savedCreators =
        state.creators.where((c) => state.wishlistCreatorIds.contains(c.id)).toList();

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Saved Wishlist'),
          bottom: const TabBar(
            indicatorColor: ArtVerseColors.pinkPrimary,
            labelColor: ArtVerseColors.pinkPrimary,
            unselectedLabelColor: ArtVerseColors.textSecondary,
            tabs: [
              Tab(text: 'Artworks'),
              Tab(text: 'Creators'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            savedArtworks.isEmpty
                ? Padding(
                    padding: const EdgeInsets.all(16),
                    child: EmptyStateView(
                      title: 'No saved artworks',
                      subtitle: 'Tap the heart on any artwork in Explore to shortlist it.',
                      actionLabel: 'Explore Artworks',
                      onAction: () => Navigator.pushNamed(context, '/explore'),
                    ),
                  )
                : GridView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: savedArtworks.length,
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 0.72,
                    ),
                    itemBuilder: (_, idx) {
                      final art = savedArtworks[idx];
                      return ArtworkCardWidget(
                        artwork: art,
                        saved: true,
                        onTap: () => Navigator.pushNamed(context, '/artwork-details', arguments: art),
                        onToggleSave: () => state.toggleWishlist('artwork', art.id),
                      );
                    },
                  ),
            savedCreators.isEmpty
                ? const Padding(
                    padding: EdgeInsets.all(16),
                    child: EmptyStateView(
                      title: 'No saved creators',
                      subtitle: 'Save your favorite studios from any creator profile.',
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: savedCreators.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (_, idx) {
                      final cr = savedCreators[idx];
                      return ListTile(
                        tileColor: ArtVerseColors.bgCard,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                          side: const BorderSide(color: ArtVerseColors.border),
                        ),
                        title: Text(cr.displayName),
                        subtitle: Text(cr.specialty, style: const TextStyle(color: ArtVerseColors.textSecondary)),
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => Navigator.pushNamed(context, '/creator-profile', arguments: cr),
                      );
                    },
                  ),
          ],
        ),
      ),
    );
  }
}
