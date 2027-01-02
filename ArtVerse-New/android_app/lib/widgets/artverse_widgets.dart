import 'dart:convert';
import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';

String resolveArtVerseAsset({
  String? url,
  String? categoryId,
  String? title,
}) {
  final raw = (url ?? '').trim();
  if (raw.startsWith('assets/')) return raw;

  final lower = '${raw.toLowerCase()} ${(title ?? '').toLowerCase()} ${(categoryId ?? '').toLowerCase()}';
  if (lower.contains('ceramic') || lower.contains('vessel') || lower.contains('clay') || lower.contains('pottery')) {
    return 'assets/images/art_ceramic_vessel.jpg';
  }
  if (lower.contains('brand') || lower.contains('stationery') || lower.contains('editorial') || lower.contains('logo') || lower.contains('foil')) {
    return 'assets/images/art_brand_editorial.jpg';
  }
  if (lower.contains('sculpture') || lower.contains('3d') || lower.contains('kinetic') || lower.contains('cantilever')) {
    return 'assets/images/art_3d_sculpture.jpg';
  }
  if (lower.contains('motion') || lower.contains('atelier') || lower.contains('hero')) {
    return 'assets/images/hero_atelier.jpg';
  }
  if (lower.contains('creator') || lower.contains('studio')) {
    return 'assets/images/creator_studio_portrait.jpg';
  }
  if (lower.contains('charcoal') || lower.contains('portrait') || lower.contains('digital')) {
    return 'assets/images/art_digital_portrait.jpg';
  }
  return 'assets/images/hero_atelier.jpg';
}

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
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 10,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.3,
        ),
      ),
    );
  }
}

class ArtVerseNetworkImage extends StatelessWidget {
  final String url;
  final String title;
  final String? categoryId;
  final double? height;
  final double? width;
  final BoxFit fit;

  const ArtVerseNetworkImage({
    super.key,
    required this.url,
    required this.title,
    this.categoryId,
    this.height,
    this.width,
    this.fit = BoxFit.cover,
  });

  @override
  Widget build(BuildContext context) {
    final trimmed = url.trim();
    final assetFallback = resolveArtVerseAsset(
      url: trimmed,
      categoryId: categoryId,
      title: title,
    );

    if (trimmed.startsWith('data:image/') && trimmed.contains(',')) {
      try {
        final b64 = trimmed.split(',').last;
        final bytes = base64Decode(b64);
        return Image.memory(
          bytes,
          height: height,
          width: width,
          fit: fit,
          errorBuilder: (_, __, ___) => _assetImage(assetFallback),
        );
      } catch (_) {
        return _assetImage(assetFallback);
      }
    }

    if (trimmed.startsWith('assets/')) {
      return _assetImage(trimmed);
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return Image.network(
        trimmed,
        height: height,
        width: width,
        fit: fit,
        loadingBuilder: (context, child, progress) {
          if (progress == null) return child;
          return _assetImage(assetFallback);
        },
        errorBuilder: (_, __, ___) => _assetImage(assetFallback),
      );
    }

    // Empty or web-relative /src/assets/... paths map directly to bundled artwork images.
    return _assetImage(assetFallback);
  }

  Widget _assetImage(String assetPath) {
    return Image.asset(
      assetPath,
      height: height,
      width: width,
      fit: fit,
      errorBuilder: (_, __, ___) => Container(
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
        child: const Icon(Icons.palette_outlined, color: ArtVerseColors.pinkPrimary, size: 28),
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
                  child: ArtVerseNetworkImage(
                    url: artwork.imageUrl,
                    title: artwork.title,
                    categoryId: artwork.categoryId,
                  ),
                ),
                Positioned.fill(
                  child: IgnorePointer(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [
                            Colors.transparent,
                            ArtVerseColors.bgPrimary.withValues(alpha: 0.35),
                          ],
                          stops: const [0.55, 1.0],
                        ),
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: 8,
                  right: 8,
                  child: InkWell(
                    onTap: onToggleSave,
                    borderRadius: BorderRadius.circular(20),
                    child: Container(
                      width: 32,
                      height: 32,
                      decoration: BoxDecoration(
                        color: saved
                            ? ArtVerseColors.pinkPrimary
                            : ArtVerseColors.bgPrimary.withValues(alpha: 0.72),
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: saved ? ArtVerseColors.pinkPrimary : Colors.white24,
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
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(10, 9, 10, 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          artwork.categoryName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: ArtVerseColors.pinkSecondary,
                            fontSize: 10.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          artwork.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 13.5,
                            color: Colors.white,
                          ),
                        ),
                      ],
                    ),
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            artwork.creatorName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              color: ArtVerseColors.textMuted,
                              fontSize: 11.5,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '₹${artwork.price}',
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            color: Colors.white,
                            fontSize: 13.5,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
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
