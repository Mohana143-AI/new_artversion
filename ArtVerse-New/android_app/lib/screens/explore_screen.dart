import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class ExploreScreen extends StatefulWidget {
  final String? initialCategoryId;
  const ExploreScreen({super.key, this.initialCategoryId});

  @override
  State<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends State<ExploreScreen> {
  String _search = '';
  String _selectedCat = 'all';
  int? _maxPrice;

  @override
  void initState() {
    super.initState();
    if (widget.initialCategoryId != null) {
      _selectedCat = widget.initialCategoryId!;
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final filtered = state.artworks.where((a) {
      final matchesCat = _selectedCat == 'all' || a.categoryId == _selectedCat;
      final matchesPrice = _maxPrice == null || a.price <= _maxPrice!;
      final q = _search.trim().toLowerCase();
      final matchesQ = q.isEmpty ||
          a.title.toLowerCase().contains(q) ||
          a.creatorName.toLowerCase().contains(q) ||
          a.categoryName.toLowerCase().contains(q) ||
          a.style.toLowerCase().contains(q);
      return matchesCat && matchesPrice && matchesQ;
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Explore Artworks'),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: [
          TextField(
            onChanged: (v) => setState(() => _search = v),
            decoration: const InputDecoration(
              hintText: 'Search portraits, posters, clay...',
              prefixIcon: Icon(Icons.search, color: ArtVerseColors.textMuted),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            height: 36,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                _catChip('all', 'All'),
                ...state.categories.map((c) => _catChip(c.id, c.name)),
              ],
            ),
          ),
          const SizedBox(height: 8),
          SizedBox(
            height: 34,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                _priceChip(null, 'Any Price'),
                _priceChip(100, '₹50–₹100'),
                _priceChip(300, 'Up to ₹300'),
                _priceChip(500, 'Up to ₹500'),
                _priceChip(1000, 'Up to ₹1,000'),
                _priceChip(5000, 'Up to ₹5,000'),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '${filtered.length} artwork${filtered.length == 1 ? '' : 's'}',
                style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12.5),
              ),
              if (_selectedCat != 'all' || _maxPrice != null || _search.isNotEmpty)
                GestureDetector(
                  onTap: () => setState(() {
                    _selectedCat = 'all';
                    _maxPrice = null;
                    _search = '';
                  }),
                  child: const Text(
                    'Reset filters',
                    style: TextStyle(color: ArtVerseColors.pinkPrimary, fontSize: 12.5, fontWeight: FontWeight.w600),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 10),
          if (filtered.isEmpty)
            EmptyStateView(
              title: 'No matching artworks',
              subtitle: 'Try a wider price range or clear your search.',
              actionLabel: 'Show All Artworks',
              onAction: () => setState(() {
                _selectedCat = 'all';
                _maxPrice = null;
                _search = '';
              }),
            )
          else
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: filtered.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 0.72,
              ),
              itemBuilder: (_, idx) {
                final art = filtered[idx];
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
    );
  }

  Widget _catChip(String id, String label) {
    final active = _selectedCat == id;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: active,
        selectedColor: ArtVerseColors.pinkPrimary,
        backgroundColor: ArtVerseColors.bgCard,
        side: BorderSide(color: active ? ArtVerseColors.pinkPrimary : ArtVerseColors.border),
        labelStyle: TextStyle(
          color: active ? Colors.white : ArtVerseColors.textSecondary,
          fontSize: 12,
          fontWeight: active ? FontWeight.w600 : FontWeight.w500,
        ),
        onSelected: (_) => setState(() => _selectedCat = id),
      ),
    );
  }

  Widget _priceChip(int? maxPrice, String label) {
    final active = _maxPrice == maxPrice;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: active,
        selectedColor: ArtVerseColors.pinkPrimary.withValues(alpha: 0.22),
        backgroundColor: ArtVerseColors.bgSecondary,
        side: BorderSide(color: active ? ArtVerseColors.pinkPrimary : ArtVerseColors.border),
        labelStyle: TextStyle(
          color: active ? ArtVerseColors.pinkSecondary : ArtVerseColors.textMuted,
          fontSize: 11.5,
          fontWeight: active ? FontWeight.w600 : FontWeight.w500,
        ),
        onSelected: (_) => setState(() => _maxPrice = maxPrice),
      ),
    );
  }
}
