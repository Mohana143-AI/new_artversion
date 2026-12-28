import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late TextEditingController _nameCtrl;
  late TextEditingController _phoneCtrl;
  late TextEditingController _locationCtrl;
  late TextEditingController _apiCtrl;
  String? _healthResult;

  @override
  void initState() {
    super.initState();
    final state = context.read<AppState>();
    _nameCtrl = TextEditingController(text: state.currentUser?.name ?? '');
    _phoneCtrl = TextEditingController(text: state.currentUser?.phone ?? '');
    _locationCtrl = TextEditingController(text: state.currentUser?.location ?? '');
    _apiCtrl = TextEditingController(text: state.api.baseUrl);
  }

  Future<void> _testBackend() async {
    final state = context.read<AppState>();
    state.updateApiBaseUrl(_apiCtrl.text);
    try {
      final res = await state.api.checkHealth();
      setState(() {
        _healthResult =
            'Connected (${res['status']}) · Razorpay configured: ${res['razorpayConfigured']}';
      });
    } catch (e) {
      setState(() => _healthResult = 'Connection failed: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Display Name')),
          const SizedBox(height: 12),
          TextField(controller: _phoneCtrl, decoration: const InputDecoration(labelText: 'Phone')),
          const SizedBox(height: 12),
          TextField(controller: _locationCtrl, decoration: const InputDecoration(labelText: 'Location')),
          const SizedBox(height: 14),
          ElevatedButton(
            onPressed: () async {
              await state.updateUserProfile(
                name: _nameCtrl.text,
                phone: _phoneCtrl.text,
                location: _locationCtrl.text,
              );
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Profile settings saved.')),
                );
              }
            },
            child: const Text('Save Profile'),
          ),
          const Divider(height: 36),
          Text('Express Backend Endpoint', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 8),
          TextField(
            controller: _apiCtrl,
            decoration: const InputDecoration(
              labelText: 'API Base URL (e.g. https://your-backend.onrender.com)',
            ),
          ),
          const SizedBox(height: 10),
          OutlinedButton(
            onPressed: _testBackend,
            child: const Text('Verify API & Razorpay Status'),
          ),
          if (_healthResult != null) ...[
            const SizedBox(height: 8),
            Text(_healthResult!, style: const TextStyle(color: ArtVerseColors.pinkSecondary, fontSize: 12)),
          ],
          const Divider(height: 36),
          OutlinedButton.icon(
            style: OutlinedButton.styleFrom(
              foregroundColor: ArtVerseColors.error,
              side: const BorderSide(color: ArtVerseColors.error),
            ),
            onPressed: () async {
              await state.logout();
              if (context.mounted) {
                Navigator.pushNamedAndRemoveUntil(context, '/login', (_) => false);
              }
            },
            icon: const Icon(Icons.logout),
            label: const Text('Sign Out'),
          ),
        ],
      ),
    );
  }
}
