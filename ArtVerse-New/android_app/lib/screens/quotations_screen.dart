import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class QuotationsScreen extends StatelessWidget {
  const QuotationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final isCreator = state.currentUser?.role == 'creator';

    return Scaffold(
      appBar: AppBar(title: Text(isCreator ? 'Requests & Quotations' : 'Quotations')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (isCreator && state.requests.isNotEmpty) ...[
            Text('Incoming Custom Briefs', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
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
                          child: Text(req.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                        ),
                        StatusPill(status: req.status),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(req.description, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13)),
                    const SizedBox(height: 10),
                    if (req.status == 'pending' || req.status == 'viewed' || req.status == 'revision_requested')
                      Align(
                        alignment: Alignment.centerRight,
                        child: ElevatedButton(
                          onPressed: () => _openQuoteDialog(context, state, req),
                          child: const Text('Send Milestone Quote'),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
          Text('Structured Quotations (${state.quotations.length})',
              style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          if (state.quotations.isEmpty)
            const EmptyStateView(
              title: 'No quotations yet',
              subtitle: 'Once a creator sends a milestone quotation, it will appear here.',
            )
          else
            ...state.quotations.map(
              (q) => Container(
                margin: const EdgeInsets.only(bottom: 14),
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
                        Text(
                          'Quote v${q.version} · ${q.creatorName}',
                          style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                        ),
                        StatusPill(status: q.status),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(q.requestTitle, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 4),
                    Text(
                      '₹${q.amount} · ${q.estimatedDays} days',
                      style: const TextStyle(
                        color: ArtVerseColors.pinkPrimary,
                        fontWeight: FontWeight.w700,
                        fontSize: 16,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(q.description, style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13)),
                    const SizedBox(height: 10),
                    ...q.milestones.map(
                      (m) => Padding(
                        padding: const EdgeInsets.symmetric(vertical: 3),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(child: Text('• ${m.title}', style: const TextStyle(fontSize: 12))),
                            Text(
                              '${m.percentage}% · Day ${m.dueDays}',
                              style: const TextStyle(color: ArtVerseColors.pinkSecondary, fontSize: 12),
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (!isCreator && q.status == 'sent') ...[
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: () => _openRevisionDialog(context, state, q),
                              child: const Text('Revision'),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () async {
                                await state.respondToQuotation(q, 'accept');
                                if (context.mounted) {
                                  Navigator.pushNamed(context, '/payment', arguments: q);
                                }
                              },
                              child: const Text('Accept & Pay'),
                            ),
                          ),
                        ],
                      ),
                    ] else if (!isCreator && q.status == 'accepted') ...[
                      const SizedBox(height: 12),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: () => Navigator.pushNamed(context, '/payment', arguments: q),
                          child: const Text('Complete Payment'),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  void _openQuoteDialog(BuildContext context, AppState state, CustomRequestModel req) {
    final amtCtrl = TextEditingController(text: '${req.budget}');
    final daysCtrl = TextEditingController(text: '9');
    final descCtrl = TextEditingController(text: 'Custom commission for "${req.title}".');

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: ArtVerseColors.bgSecondary,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 20,
          bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Send Quotation', style: Theme.of(ctx).textTheme.titleLarge),
            const SizedBox(height: 12),
            TextField(
              controller: amtCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Total Amount (INR)'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: daysCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Estimated Days'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: descCtrl,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Scope & Deliverables'),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () async {
                  final days = int.tryParse(daysCtrl.text) ?? 9;
                  await state.sendQuotation(
                    request: req,
                    amount: int.tryParse(amtCtrl.text) ?? req.budget,
                    estimatedDays: days,
                    description: descCtrl.text,
                    milestones: [
                      MilestoneModel(
                        id: 'ms_1',
                        title: 'Concept & Proof',
                        description: 'Initial sketch',
                        percentage: 30,
                        dueDays: (days * 0.3).round().clamp(1, days),
                        status: 'pending',
                      ),
                      MilestoneModel(
                        id: 'ms_2',
                        title: 'Core Execution',
                        description: 'Refinement & preview',
                        percentage: 40,
                        dueDays: (days * 0.7).round().clamp(2, days),
                        status: 'pending',
                      ),
                      MilestoneModel(
                        id: 'ms_3',
                        title: 'Final Delivery',
                        description: 'Master files / dispatch',
                        percentage: 30,
                        dueDays: days,
                        status: 'pending',
                      ),
                    ],
                  );
                  if (ctx.mounted) Navigator.pop(ctx);
                },
                child: const Text('Send Quote'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _openRevisionDialog(BuildContext context, AppState state, QuotationModel q) {
    final noteCtrl = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArtVerseColors.bgCard,
        title: const Text('Request Revision'),
        content: TextField(
          controller: noteCtrl,
          maxLines: 3,
          decoration: const InputDecoration(hintText: 'What should the creator adjust?'),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () async {
              await state.respondToQuotation(q, 'revision', revisionNote: noteCtrl.text);
              if (ctx.mounted) Navigator.pop(ctx);
            },
            child: const Text('Send'),
          ),
        ],
      ),
    );
  }
}
