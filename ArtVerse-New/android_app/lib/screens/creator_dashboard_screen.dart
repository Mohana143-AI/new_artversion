import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class CreatorDashboardScreen extends StatelessWidget {
  const CreatorDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final user = state.currentUser;
    final paidRevenue = state.orders
        .where((o) => o.paymentStatus == 'paid')
        .fold<int>(0, (sum, o) => sum + o.totalAmount);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Creator Studio'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none),
            onPressed: () => Navigator.pushNamed(context, '/notifications'),
          ),
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            onPressed: () => Navigator.pushNamed(context, '/settings'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            user?.name ?? 'Studio Dashboard',
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 4),
          const Text(
            'Manage incoming custom requests, send milestone quotations, and update deliveries.',
            style: TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              _stat('Requests', '${state.requests.length}'),
              const SizedBox(width: 10),
              _stat('Orders', '${state.orders.length}'),
              const SizedBox(width: 10),
              _stat('Earnings', '₹$paidRevenue'),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: ElevatedButton(
                  onPressed: () => Navigator.pushNamed(context, '/quotations'),
                  child: const Text('Review Requests'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.pushNamed(context, '/orders'),
                  child: const Text('Active Orders'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Text('Incoming Commission Briefs', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          if (state.requests.isEmpty)
            const EmptyStateView(
              title: 'No incoming briefs yet',
              subtitle: 'New customer project briefs sent to your studio appear here live.',
            )
          else
            ...state.requests.map(
              (req) => Container(
                margin: const EdgeInsets.only(bottom: 12),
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
                        Expanded(
                          child: Text(
                            req.title,
                            style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                          ),
                        ),
                        StatusPill(status: req.status),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '${req.customerName} · ₹${req.budget} · Due ${req.deadline}',
                      style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                    ),
                    const SizedBox(height: 10),
                    Align(
                      alignment: Alignment.centerRight,
                      child: TextButton(
                        onPressed: () => Navigator.pushNamed(context, '/quotations'),
                        child: const Text('Open in Quotations →'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _stat(String label, String val) {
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
            Text(
              val,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: ArtVerseColors.pinkSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
