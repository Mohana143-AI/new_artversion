import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: state.notifications.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(16),
              child: EmptyStateView(
                title: 'All caught up',
                subtitle: 'Quotation, payment, milestone, and delivery alerts appear here.',
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: state.notifications.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (_, idx) {
                final n = state.notifications[idx];
                return InkWell(
                  onTap: () {
                    state.markNotificationRead(n.id);
                    if (n.linkTo.startsWith('/quotations')) {
                      Navigator.pushNamed(context, '/quotations');
                    } else if (n.linkTo.startsWith('/orders')) {
                      Navigator.pushNamed(context, '/orders');
                    }
                  },
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: n.isRead
                          ? ArtVerseColors.bgCard
                          : ArtVerseColors.pinkPrimary.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: n.isRead
                            ? ArtVerseColors.border
                            : ArtVerseColors.pinkPrimary.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(n.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                            if (!n.isRead)
                              const Text(
                                'NEW',
                                style: TextStyle(color: ArtVerseColors.pinkPrimary, fontSize: 10, fontWeight: FontWeight.w700),
                              ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(n.message, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13)),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
