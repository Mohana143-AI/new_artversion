import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class OrdersScreen extends StatelessWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Commission Orders')),
      body: state.orders.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(16),
              child: EmptyStateView(
                title: 'No orders yet',
                subtitle: 'Verified paid commissions appear here with live milestone tracking.',
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: state.orders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (_, idx) {
                final ord = state.orders[idx];
                final done = ord.milestones.where((m) => m.status == 'completed').length;
                return InkWell(
                  onTap: () => Navigator.pushNamed(context, '/order-tracking', arguments: ord),
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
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
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                ord.title,
                                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                              ),
                            ),
                            StatusPill(status: ord.orderStatus),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${ord.creatorName} · $done/${ord.milestones.length} milestones · ₹${ord.totalAmount}',
                          style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
