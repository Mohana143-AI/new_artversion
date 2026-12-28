import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';

class PaymentScreen extends StatefulWidget {
  final QuotationModel quotation;
  const PaymentScreen({super.key, required this.quotation});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  late final Razorpay _razorpay;
  bool _processing = false;
  String? _statusMsg;

  @override
  void initState() {
    super.initState();
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handleSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _handleError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, (_) {});
  }

  @override
  void dispose() {
    _razorpay.clear();
    super.dispose();
  }

  Future<void> _startCheckout() async {
    setState(() {
      _processing = true;
      _statusMsg = null;
    });
    final state = context.read<AppState>();
    try {
      final orderResp = await state.api.createRazorpayOrder(
        quotationId: widget.quotation.id,
        amountInr: widget.quotation.amount,
      );
      if (orderResp['configured'] != true || orderResp['razorpayOrderId'] == null) {
        setState(() {
          _statusMsg = orderResp['message']?.toString() ??
              'Razorpay Test Mode keys are not configured on the Express server yet.';
          _processing = false;
        });
        return;
      }

      _razorpay.open({
        'key': orderResp['keyId'],
        'amount': orderResp['amountPaise'],
        'currency': 'INR',
        'name': 'ArtVerse Marketplace',
        'description': widget.quotation.requestTitle,
        'order_id': orderResp['razorpayOrderId'],
        'prefill': {
          'name': state.currentUser?.name ?? widget.quotation.customerName,
          'email': state.currentUser?.email ?? '',
        },
        'theme': {'color': '#FF4FA3'},
      });
    } catch (e) {
      setState(() {
        _statusMsg = 'Could not connect to payment server (${state.api.baseUrl}): $e';
        _processing = false;
      });
    }
  }

  Future<void> _handleSuccess(PaymentSuccessResponse res) async {
    final state = context.read<AppState>();
    try {
      final verify = await state.api.verifyRazorpayPayment(
        quotationId: widget.quotation.id,
        razorpayOrderId: res.orderId ?? '',
        razorpayPaymentId: res.paymentId ?? '',
        razorpaySignature: res.signature ?? '',
      );
      if (verify['verified'] == true) {
        final order = await state.finalizeVerifiedPayment(
          quotation: widget.quotation,
          razorpayOrderId: res.orderId ?? '',
          razorpayPaymentId: res.paymentId ?? '',
        );
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Payment verified! Commission order started.')),
        );
        Navigator.pushReplacementNamed(context, '/order-tracking', arguments: order);
      } else {
        setState(() {
          _statusMsg = verify['message']?.toString() ?? 'Signature verification failed.';
          _processing = false;
        });
      }
    } catch (e) {
      setState(() {
        _statusMsg = 'Verification error: $e';
        _processing = false;
      });
    }
  }

  void _handleError(PaymentFailureResponse res) {
    setState(() {
      _statusMsg = res.message ?? 'Payment cancelled or failed.';
      _processing = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final q = widget.quotation;
    return Scaffold(
      appBar: AppBar(title: const Text('Verified Checkout')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: ArtVerseColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Creator: ${q.creatorName}',
                      style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12)),
                  const SizedBox(height: 6),
                  Text(q.requestTitle, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 10),
                  Text(
                    '₹${q.amount}',
                    style: const TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                      color: ArtVerseColors.pinkPrimary,
                    ),
                  ),
                  const Divider(height: 24),
                  ...q.milestones.map(
                    (m) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(child: Text(m.title, style: const TextStyle(fontSize: 13))),
                          Text('${m.percentage}%', style: const TextStyle(color: ArtVerseColors.textSecondary)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            if (_statusMsg != null) ...[
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: ArtVerseColors.bgCard,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: ArtVerseColors.warning.withValues(alpha: 0.6)),
                ),
                child: Text(_statusMsg!, style: const TextStyle(color: ArtVerseColors.warning, fontSize: 12)),
              ),
            ],
            const Spacer(),
            const Text(
              'Secured by server-side Razorpay order creation & HMAC-SHA256 verification.',
              style: TextStyle(color: ArtVerseColors.textMuted, fontSize: 12),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _processing ? null : _startCheckout,
                icon: const Icon(Icons.lock_outline),
                label: Text(_processing ? 'Opening Razorpay...' : 'Pay ₹${q.amount} via Razorpay'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
