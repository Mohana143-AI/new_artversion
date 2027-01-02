import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  String baseUrl;

  ApiService({required this.baseUrl});

  String get _cleanBase {
    final trimmed = baseUrl.trim();
    return trimmed.endsWith('/') ? trimmed.substring(0, trimmed.length - 1) : trimmed;
  }

  Map<String, dynamic> _parseJsonMap(http.Response resp) {
    final trimmed = resp.body.trim();
    if (resp.statusCode == 502 || resp.statusCode == 503 || resp.statusCode == 504) {
      throw Exception(
        'Payment server is waking up (HTTP ${resp.statusCode}). Please wait 20–30 seconds and try again.',
      );
    }
    if (trimmed.isEmpty || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
      throw Exception(
        'Could not reach ArtVerse server (HTTP ${resp.statusCode}). Please check your internet connection and retry.',
      );
    }
    final decoded = jsonDecode(trimmed);
    if (decoded is Map) {
      return Map<String, dynamic>.from(decoded);
    }
    throw Exception('Unexpected response format from server.');
  }

  Future<http.Response> _sendWithRetry(Future<http.Response> Function() requestFn) async {
    try {
      final first = await requestFn();
      if (first.statusCode == 502 || first.statusCode == 503 || first.statusCode == 504) {
        await Future.delayed(const Duration(seconds: 4));
        return await requestFn();
      }
      return first;
    } on TimeoutException {
      await Future.delayed(const Duration(seconds: 2));
      return await requestFn();
    }
  }

  Future<Map<String, dynamic>> checkHealth() async {
    try {
      final resp = await _sendWithRetry(
        () => http
            .get(Uri.parse('$_cleanBase/api/health'))
            .timeout(const Duration(seconds: 55)),
      );
      return _parseJsonMap(resp);
    } on TimeoutException {
      throw Exception(
        'Server took too long to wake up. Please tap Retry in a few seconds.',
      );
    }
  }

  Future<String> uploadBase64Image(String dataUrl) async {
    final resp = await _sendWithRetry(
      () => http
          .post(
            Uri.parse('$_cleanBase/api/uploads'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'dataUrl': dataUrl}),
          )
          .timeout(const Duration(seconds: 55)),
    );

    final json = _parseJsonMap(resp);
    if (resp.statusCode >= 400 || json['url'] == null) {
      throw Exception(json['message'] ?? 'Image upload failed. Please try again.');
    }
    return '$_cleanBase${json['url']}';
  }

  Future<Map<String, dynamic>> createRazorpayOrder({
    required String quotationId,
    required int amountInr,
  }) async {
    try {
      final resp = await _sendWithRetry(
        () => http
            .post(
              Uri.parse('$_cleanBase/api/payments/create-order'),
              headers: {'Content-Type': 'application/json'},
              body: jsonEncode({
                'quotationId': quotationId,
                'amountInr': amountInr,
              }),
            )
            .timeout(const Duration(seconds: 60)),
      );

      return _parseJsonMap(resp)..['httpStatus'] = resp.statusCode;
    } on TimeoutException {
      throw Exception(
        'Payment server is still waking up. Please tap Pay again in a moment.',
      );
    }
  }

  Future<Map<String, dynamic>> verifyRazorpayPayment({
    required String quotationId,
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    final resp = await _sendWithRetry(
      () => http
          .post(
            Uri.parse('$_cleanBase/api/payments/verify'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'quotationId': quotationId,
              'razorpay_order_id': razorpayOrderId,
              'razorpay_payment_id': razorpayPaymentId,
              'razorpay_signature': razorpaySignature,
            }),
          )
          .timeout(const Duration(seconds: 60)),
    );

    return _parseJsonMap(resp)..['httpStatus'] = resp.statusCode;
  }
}
