import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class CustomerHomeScreen extends StatelessWidget {
  const CustomerHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final user = state.currentUser;

    return Scaffold(
      appBar: AppBar(
        title: RichText(
          text: const TextSpan(
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
            children: [
              TextSpan(text: 'Art', style: TextStyle(color: Colors.white)),
              TextSpan(text: 'Verse', style: TextStyle(color: ArtVerseColors.pinkPrimary)),
            ],
          ),
        ),
        actions: [
          IconButton(
            icon: Badge(
              isLabelVisible: state.unreadNotificationCount > 0,
              label: Text('${state.unreadNotificationCount}'),
              backgroundColor: ArtVerseColors.pinkPrimary,
              child: const Icon(Icons.notifications_none),
            ),
            onPressed: () => Navigator.pushNamed(context, '/notifications'),
          ),
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            onPressed: () => Navigator.pushNamed(context, '/settings'),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: ArtVerseColors.pinkPrimary,
        onRefresh: () async => state.refreshVerification(),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (state.emailVerificationPending)
              Container(
                margin: const EdgeInsets.only(bottom: 14),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: ArtVerseColors.bgCard,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: ArtVerseColors.warning.withValues(alpha: 0.5)),
                ),
                child: Row(
                  children: [
                    const Expanded(
                      child: Text(
                        'Verify your email inbox to unlock live Firestore sync.',
                        style: TextStyle(color: ArtVerseColors.warning, fontSize: 12),
                      ),
                    ),
                    TextButton(
                      onPressed: () => state.refreshVerification(),
                      child: const Text('Refresh'),
                    ),
                  ],
                ),
              ),
            Text(
              'Welcome back, ${user?.name ?? 'Collector'}',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 4),
            const Text(
              'Commission custom artwork or track active studio milestones.',
              style: TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                _kpiBox('Requests', '${state.requests.length}'),
                const SizedBox(width: 10),
                _kpiBox('Quotes', '${state.quotations.length}'),
                const SizedBox(width: 10),
                _kpiBox('Orders', '${state.orders.length}'),
              ],
            ),
            const SizedBox(height: 18),
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () => Navigator.pushNamed(context, '/custom-request'),
                    icon: const Icon(Icons.add_circle_outline, size: 18),
                    label: const Text('New Request'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => Navigator.pushNamed(context, '/quotations'),
                    icon: const Icon(Icons.receipt_long_outlined, size: 18),
                    label: const Text('Quotations'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Featured Artworks', style: Theme.of(context).textTheme.titleLarge),
                TextButton(
                  onPressed: () => Navigator.pushNamed(context, '/explore'),
                  child: const Text('Explore all', style: TextStyle(color: ArtVerseColors.pinkPrimary)),
                ),
              ],
            ),
            const SizedBox(height: 10),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: state.artworks.take(4).length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 0.72,
              ),
              itemBuilder: (_, idx) {
                final art = state.artworks[idx];
                return ArtworkCardWidget(
                  artwork: art,
                  saved: state.wishlistArtworkIds.contains(art.id),
                  onTap: () => Navigator.pushNamed(context, '/artwork-details', arguments: art),
                  onToggleSave: () => state.toggleWishlist('artwork', art.id),
                );
              },
            ),
          ],
        ),
      ),
      bottomNavigationBar: BottomNavigationBar(
        backgroundColor: ArtVerseColors.bgSecondary,
        selectedItemColor: ArtVerseColors.pinkPrimary,
        unselectedItemColor: ArtVerseColors.textMuted,
        type: BottomNavigationBarType.fixed,
        currentIndex: 0,
        onTap: (idx) {
          switch (idx) {
            case 1:
              Navigator.pushNamed(context, '/explore');
              break;
            case 2:
              Navigator.pushNamed(context, '/categories');
              break;
            case 3:
              Navigator.pushNamed(context, '/orders');
              break;
            case 4:
              Navigator.pushNamed(context, '/wishlist');
              break;
          }
        },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home_outlined), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.explore_outlined), label: 'Explore'),
          BottomNavigationBarItem(icon: Icon(Icons.grid_view_outlined), label: 'Categories'),
          BottomNavigationBarItem(icon: Icon(Icons.local_shipping_outlined), label: 'Orders'),
          BottomNavigationBarItem(icon: Icon(Icons.favorite_border), label: 'Wishlist'),
        ],
      ),
    );
  }

  Widget _kpiBox(String label, String val) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: ArtVerseColors.bgCard,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: ArtVerseColors.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12)),
            const SizedBox(height: 4),
            Text(val, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}
