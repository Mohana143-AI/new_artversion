import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  String baseUrl;

  ApiService({required this.baseUrl});

  String get _cleanBase => baseUrl.endsWith('/') ? baseUrl.substring(0, baseUrl.length - 1) : baseUrl;

  Future<Map<String, dynamic>> checkHealth() async {
    final resp = await http
        .get(Uri.parse('$_cleanBase/api/health'))
        .timeout(const Duration(seconds: 6));
    return Map<String, dynamic>.from(jsonDecode(resp.body) as Map);
  }

  Future<String> uploadBase64Image(String dataUrl) async {
    final resp = await http
        .post(
          Uri.parse('$_cleanBase/api/uploads'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'dataUrl': dataUrl}),
        )
        .timeout(const Duration(seconds: 15));

    final json = Map<String, dynamic>.from(jsonDecode(resp.body) as Map);
    if (resp.statusCode >= 400 || json['url'] == null) {
      throw Exception(json['message'] ?? 'Image upload failed');
    }
    return '$_cleanBase${json['url']}';
  }

  Future<Map<String, dynamic>> createRazorpayOrder({
    required String quotationId,
    required int amountInr,
  }) async {
    final resp = await http
        .post(
          Uri.parse('$_cleanBase/api/payments/create-order'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'quotationId': quotationId,
            'amountInr': amountInr,
          }),
        )
        .timeout(const Duration(seconds: 10));

    return Map<String, dynamic>.from(jsonDecode(resp.body) as Map)
      ..['httpStatus'] = resp.statusCode;
  }

  Future<Map<String, dynamic>> verifyRazorpayPayment({
    required String quotationId,
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    final resp = await http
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
        .timeout(const Duration(seconds: 10));

    return Map<String, dynamic>.from(jsonDecode(resp.body) as Map)
      ..['httpStatus'] = resp.statusCode;
  }
}
