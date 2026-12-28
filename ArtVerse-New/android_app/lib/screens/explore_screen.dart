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
      final q = _search.trim().toLowerCase();
      final matchesQ = q.isEmpty ||
          a.title.toLowerCase().contains(q) ||
          a.creatorName.toLowerCase().contains(q) ||
          a.style.toLowerCase().contains(q);
      return matchesCat && matchesQ;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Explore Marketplace')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            onChanged: (v) => setState(() => _search = v),
            decoration: const InputDecoration(
              hintText: 'Search artworks, styles, or creators...',
              prefixIcon: Icon(Icons.search, color: ArtVerseColors.textMuted),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            height: 38,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                _catChip('all', 'All'),
                ...state.categories.map((c) => _catChip(c.id, c.name)),
              ],
            ),
          ),
          const SizedBox(height: 16),
          if (filtered.isEmpty)
            const EmptyStateView(
              title: 'No matching works',
              subtitle: 'Adjust your search term or category filter.',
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
        side: const BorderSide(color: ArtVerseColors.border),
        labelStyle: TextStyle(
          color: active ? Colors.white : ArtVerseColors.textSecondary,
          fontSize: 12,
        ),
        onSelected: (_) => setState(() => _selectedCat = id),
      ),
    );
  }
}
