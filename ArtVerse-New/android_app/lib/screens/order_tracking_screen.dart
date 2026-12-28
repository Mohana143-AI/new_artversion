import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class OrderTrackingScreen extends StatefulWidget {
  final OrderModel order;
  const OrderTrackingScreen({super.key, required this.order});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  final _noteCtrl = TextEditingController();
  final _deliveryCtrl = TextEditingController();
  final _reviewCtrl = TextEditingController();
  String _selectedMilestoneId = '';
  int _rating = 5;

  @override
  void initState() {
    super.initState();
    _selectedMilestoneId = widget.order.milestones.firstOrNull?.id ?? '';
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final order = state.orders.where((o) => o.id == widget.order.id).firstOrNull ?? widget.order;
    final isCreator = state.currentUser?.role == 'creator';

    return Scaffold(
      appBar: AppBar(title: Text('Order ${order.id}')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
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
                    StatusPill(status: order.paymentStatus),
                    StatusPill(status: order.orderStatus),
                  ],
                ),
                const SizedBox(height: 8),
                Text(order.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 4),
                Text(
                  '${order.creatorName} · ₹${order.totalAmount}',
                  style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Text('Milestones', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          ...order.milestones.map(
            (m) => Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: ArtVerseColors.border),
              ),
              child: Row(
                children: [
                  Icon(
                    m.status == 'completed' ? Icons.check_circle : Icons.schedule,
                    color: m.status == 'completed' ? ArtVerseColors.success : ArtVerseColors.pinkPrimary,
                    size: 20,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(m.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text(m.description,
                            style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12)),
                      ],
                    ),
                  ),
                  Text('${m.percentage}%', style: const TextStyle(color: ArtVerseColors.pinkSecondary)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),
          Text('Studio Progress Timeline', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          StreamBuilder<List<OrderUpdateModel>>(
            stream: state.watchOrderUpdates(order.id),
            builder: (_, snap) {
              final updates = snap.data ?? [];
              if (updates.isEmpty) {
                return const EmptyStateView(
                  title: 'No progress notes yet',
                  subtitle: 'Studio photos and milestone updates posted by the creator appear here live.',
                );
              }
              return Column(
                children: updates
                    .map(
                      (u) => Container(
                        width: double.infinity,
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: ArtVerseColors.bgCard,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: ArtVerseColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              u.milestoneTitle,
                              style: const TextStyle(
                                  color: ArtVerseColors.pinkSecondary, fontWeight: FontWeight.w600, fontSize: 12),
                            ),
                            const SizedBox(height: 4),
                            Text(u.note, style: const TextStyle(fontSize: 14)),
                          ],
                        ),
                      ),
                    )
                    .toList(),
              );
            },
          ),
          if (isCreator && order.orderStatus != 'delivered') ...[
            const SizedBox(height: 20),
            Text('Post Milestone Update', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            if (order.milestones.isNotEmpty)
              DropdownButtonFormField<String>(
                initialValue: _selectedMilestoneId,
                dropdownColor: ArtVerseColors.bgElevated,
                decoration: const InputDecoration(labelText: 'Milestone'),
                items: order.milestones
                    .map((m) => DropdownMenuItem(value: m.id, child: Text(m.title)))
                    .toList(),
                onChanged: (v) => setState(() => _selectedMilestoneId = v ?? _selectedMilestoneId),
              ),
            const SizedBox(height: 10),
            TextField(
              controller: _noteCtrl,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Progress Note'),
            ),
            const SizedBox(height: 10),
            ElevatedButton(
              onPressed: () async {
                if (_noteCtrl.text.trim().isEmpty) return;
                await state.postOrderUpdate(
                  order: order,
                  milestoneId: _selectedMilestoneId,
                  milestoneStatus: 'completed',
                  note: _noteCtrl.text,
                );
                _noteCtrl.clear();
              },
              child: const Text('Save Milestone Progress'),
            ),
            const SizedBox(height: 18),
            TextField(
              controller: _deliveryCtrl,
              decoration: const InputDecoration(labelText: 'Final Delivery Note / Tracking ID'),
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              onPressed: () async {
                if (_deliveryCtrl.text.trim().isEmpty) return;
                await state.markOrderDelivered(order, _deliveryCtrl.text);
                _deliveryCtrl.clear();
              },
              child: const Text('Submit Final Delivery'),
            ),
          ],
          if (!isCreator && order.orderStatus == 'delivered' && order.customerConfirmedAt == null) ...[
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: () => state.confirmDelivery(order),
              child: const Text('Confirm Delivery Received'),
            ),
          ],
          if (!isCreator && order.customerConfirmedAt != null) ...[
            const SizedBox(height: 20),
            Text('Leave a Review', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            DropdownButtonFormField<int>(
              initialValue: _rating,
              dropdownColor: ArtVerseColors.bgElevated,
              items: [5, 4, 3, 2, 1]
                  .map((r) => DropdownMenuItem(value: r, child: Text('$r Stars')))
                  .toList(),
              onChanged: (v) => setState(() => _rating = v ?? 5),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _reviewCtrl,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Your Review'),
            ),
            const SizedBox(height: 10),
            ElevatedButton(
              onPressed: () async {
                if (_reviewCtrl.text.trim().isEmpty) return;
                await state.submitReview(order: order, rating: _rating, comment: _reviewCtrl.text);
                _reviewCtrl.clear();
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Review published!')),
                  );
                }
              },
              child: const Text('Publish Review'),
            ),
          ],
        ],
      ),
    );
  }
}
