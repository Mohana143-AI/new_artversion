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
    final displayArtworks = state.artworks.take(6).toList();

    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        titleSpacing: 16,
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.asset(
                'assets/images/artverse_logo.jpg',
                width: 28,
                height: 28,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 9),
            RichText(
              text: const TextSpan(
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                children: [
                  TextSpan(text: 'Art', style: TextStyle(color: Colors.white)),
                  TextSpan(text: 'Verse', style: TextStyle(color: ArtVerseColors.pinkPrimary)),
                ],
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            icon: Badge(
              isLabelVisible: state.unreadNotificationCount > 0,
              label: Text('${state.unreadNotificationCount}'),
              backgroundColor: ArtVerseColors.pinkPrimary,
              child: const Icon(Icons.notifications_none),
            ),
            onPressed: () => Navigator.pushNamed(context, '/notifications'),
          ),
          IconButton(
            tooltip: 'Settings',
            icon: const Icon(Icons.settings_outlined),
            onPressed: () => Navigator.pushNamed(context, '/settings'),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: ArtVerseColors.pinkPrimary,
        onRefresh: () async => state.refreshVerification(),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
          children: [
            if (state.emailVerificationPending)
              Container(
                margin: const EdgeInsets.only(bottom: 14),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                decoration: BoxDecoration(
                  color: ArtVerseColors.bgCard,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: ArtVerseColors.warning.withValues(alpha: 0.5)),
                ),
                child: Row(
                  children: [
                    const Expanded(
                      child: Text(
                        'Verify your email inbox to save orders & sync live.',
                        style: TextStyle(color: ArtVerseColors.warning, fontSize: 12),
                      ),
                    ),
                    TextButton(
                      onPressed: () => state.refreshVerification(),
                      child: const Text('Check'),
                    ),
                  ],
                ),
              ),
            Text(
              'Hi, ${user?.name.split(' ').first ?? 'there'}',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 4),
            const Text(
              'Custom sketches, portraits & gifts starting from ₹50.',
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
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: SizedBox(
                    height: 48,
                    child: ElevatedButton.icon(
                      onPressed: () => Navigator.pushNamed(context, '/custom-request'),
                      icon: const Icon(Icons.add_rounded, size: 20),
                      label: const Text('New Request', maxLines: 1, overflow: TextOverflow.ellipsis),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: SizedBox(
                    height: 48,
                    child: OutlinedButton.icon(
                      onPressed: () => Navigator.pushNamed(context, '/quotations'),
                      icon: const Icon(Icons.receipt_long_outlined, size: 18),
                      label: const Text('Quotations', maxLines: 1, overflow: TextOverflow.ellipsis),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 22),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Featured Artworks', style: Theme.of(context).textTheme.titleLarge),
                TextButton(
                  onPressed: () => Navigator.pushNamed(context, '/explore'),
                  child: const Text(
                    'Explore all',
                    style: TextStyle(color: ArtVerseColors.pinkPrimary, fontWeight: FontWeight.w600),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              height: 36,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  _quickChip(context, 'All', () => Navigator.pushNamed(context, '/explore')),
                  ...state.categories.map(
                    (c) => _quickChip(
                      context,
                      c.name.split(' ').first,
                      () => Navigator.pushNamed(context, '/explore', arguments: c.id),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: displayArtworks.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 0.72,
              ),
              itemBuilder: (_, idx) {
                final art = displayArtworks[idx];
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
        selectedFontSize: 11,
        unselectedFontSize: 11,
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
          BottomNavigationBarItem(icon: Icon(Icons.home_outlined), activeIcon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.explore_outlined), activeIcon: Icon(Icons.explore), label: 'Explore'),
          BottomNavigationBarItem(icon: Icon(Icons.grid_view_outlined), activeIcon: Icon(Icons.grid_view), label: 'Browse'),
          BottomNavigationBarItem(icon: Icon(Icons.local_shipping_outlined), label: 'Orders'),
          BottomNavigationBarItem(icon: Icon(Icons.favorite_border), activeIcon: Icon(Icons.favorite), label: 'Saved'),
        ],
      ),
    );
  }

  Widget _quickChip(BuildContext context, String label, VoidCallback onTap) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ActionChip(
        label: Text(label, style: const TextStyle(color: Colors.white, fontSize: 12)),
        backgroundColor: ArtVerseColors.bgCard,
        side: const BorderSide(color: ArtVerseColors.border),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        onPressed: onTap,
      ),
    );
  }

  Widget _kpiBox(String label, String val) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        decoration: BoxDecoration(
          color: ArtVerseColors.bgCard,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: ArtVerseColors.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 11.5)),
            const SizedBox(height: 4),
            Text(val, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
          ],
        ),
      ),
    );
  }
}
