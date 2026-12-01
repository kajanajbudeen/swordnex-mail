import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:local_auth/local_auth.dart';

class SwordNexApiService {
  static const String baseUrl = 'https://mail.swordnex.com/api';
  final FlutterSecureStorage _storage = const FlutterSecureStorage();
  final LocalAuthentication _localAuth = LocalAuthentication();

  Future<bool> authenticateWithBiometrics() async {
    final bool canAuthenticateWithBiometrics = await _localAuth.canCheckBiometrics;
    final bool canAuthenticate = canAuthenticateWithBiometrics || await _localAuth.isDeviceSupported();
    if (!canAuthenticate) return false;

    return await _localAuth.authenticate(
      localizedReason: 'Please authenticate with Face ID or Fingerprint to access SwordNex Mail',
      options: const AuthenticationOptions(
        biometricOnly: true,
        stickyAuth: true,
      ),
    );
  }

  Future<String?> getAccessToken() async {
    return await _storage.read(key: 'swordnex_access_token');
  }

  Future<List<dynamic>> fetchInboxMessages() async {
    final token = await getAccessToken();
    final response = await http.get(
      Uri.parse('$baseUrl/mail/messages?folder=inbox'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['messages'] ?? [];
    }
    return [];
  }

  Future<Map<String, dynamic>> sendEmail({
    required List<String> to,
    required String subject,
    required String bodyHtml,
  }) async {
    final token = await getAccessToken();
    final response = await http.post(
      Uri.parse('$baseUrl/mail/send'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'to': to,
        'subject': subject,
        'html': bodyHtml,
      }),
    );

    return jsonDecode(response.body);
  }
}
