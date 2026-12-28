import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';

class StatusPill extends StatelessWidget {
  final String status;

  const StatusPill({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    Color color = ArtVerseColors.textSecondary;
    switch (status) {
      case 'paid':
      case 'completed':
      case 'delivered':
      case 'accepted':
        color = ArtVerseColors.success;
        break;
      case 'quoted':
      case 'in_progress':
      case 'sent':
        color = ArtVerseColors.pinkPrimary;
        break;
      case 'pending':
      case 'revision_requested':
      case 'payment_pending':
        color = ArtVerseColors.warning;
        break;
      case 'rejected':
      case 'failed':
        color = ArtVerseColors.error;
        break;
    }

    final label = status.replaceAll('_', ' ').toUpperCase();
    return Text(
      label,
      style: TextStyle(
        color: color,
        fontSize: 11,
        fontWeight: FontWeight.w700,
        letterSpacing: 0.4,
      ),
    );
  }
}

class ArtVerseNetworkImage extends StatelessWidget {
  final String url;
  final String title;
  final double? height;
  final double? width;

  const ArtVerseNetworkImage({
    super.key,
    required this.url,
    required this.title,
    this.height,
    this.width,
  });

  @override
  Widget build(BuildContext context) {
    final valid = url.startsWith('http://') || url.startsWith('https://');
    if (!valid) {
      return _fallback();
    }
    return Image.network(
      url,
      height: height,
      width: width,
      fit: BoxFit.cover,
      errorBuilder: (_, __, ___) => _fallback(),
    );
  }

  Widget _fallback() {
    return Container(
      height: height,
      width: width,
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF1A1A24), Color(0xFF2B1626)],
        ),
      ),
      alignment: Alignment.center,
      padding: const EdgeInsets.all(12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.auto_awesome, color: ArtVerseColors.pinkPrimary, size: 24),
          const SizedBox(height: 6),
          Text(
            title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: const TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }
}

class ArtworkCardWidget extends StatelessWidget {
  final ArtworkModel artwork;
  final bool saved;
  final VoidCallback onTap;
  final VoidCallback onToggleSave;

  const ArtworkCardWidget({
    super.key,
    required this.artwork,
    required this.saved,
    required this.onTap,
    required this.onToggleSave,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        decoration: BoxDecoration(
          color: ArtVerseColors.bgCard,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: ArtVerseColors.border),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                AspectRatio(
                  aspectRatio: 4 / 3,
                  child: ArtVerseNetworkImage(url: artwork.imageUrl, title: artwork.title),
                ),
                Positioned(
                  top: 8,
                  right: 8,
                  child: InkWell(
                    onTap: onToggleSave,
                    borderRadius: BorderRadius.circular(8),
                    child: Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: saved
                            ? ArtVerseColors.pinkPrimary
                            : ArtVerseColors.bgPrimary.withValues(alpha: 0.75),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: saved ? ArtVerseColors.pinkPrimary : ArtVerseColors.border,
                        ),
                      ),
                      child: Icon(
                        saved ? Icons.favorite : Icons.favorite_border,
                        color: Colors.white,
                        size: 16,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${artwork.categoryName} · ${artwork.style}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 11),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    artwork.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          artwork.creatorName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: ArtVerseColors.textMuted, fontSize: 12),
                        ),
                      ),
                      Text(
                        '₹${artwork.price}',
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          color: ArtVerseColors.pinkSecondary,
                          fontSize: 13,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class EmptyStateView extends StatelessWidget {
  final String title;
  final String subtitle;
  final String? actionLabel;
  final VoidCallback? onAction;

  const EmptyStateView({
    super.key,
    required this.title,
    required this.subtitle,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: ArtVerseColors.bgCard,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: ArtVerseColors.border),
      ),
      child: Column(
        children: [
          const Icon(Icons.layers_clear_outlined, color: ArtVerseColors.pinkPrimary, size: 32),
          const SizedBox(height: 10),
          Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 6),
          Text(
            subtitle,
            textAlign: TextAlign.center,
            style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
          ),
          if (actionLabel != null && onAction != null) ...[
            const SizedBox(height: 14),
            ElevatedButton(onPressed: onAction, child: Text(actionLabel!)),
          ],
        ],
      ),
    );
  }
}
