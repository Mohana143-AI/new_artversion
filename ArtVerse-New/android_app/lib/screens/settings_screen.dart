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
  bool _checkingServer = false;
  bool _sendingReset = false;

  @override
  void initState() {
    super.initState();
    final state = context.read<AppState>();
    _nameCtrl = TextEditingController(text: state.currentUser?.name ?? '');
    _phoneCtrl = TextEditingController(text: state.currentUser?.phone ?? '');
    _locationCtrl = TextEditingController(text: state.currentUser?.location ?? '');
    _apiCtrl = TextEditingController(text: state.api.baseUrl);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _locationCtrl.dispose();
    _apiCtrl.dispose();
    super.dispose();
  }

  Future<void> _testBackend() async {
    final state = context.read<AppState>();
    state.updateApiBaseUrl(_apiCtrl.text);
    setState(() {
      _checkingServer = true;
      _healthResult = 'Waking up payment server (may take up to 50s on first call)...';
    });
    try {
      final res = await state.api.checkHealth();
      if (mounted) {
        setState(() {
          _healthResult =
              'Connected · Payments ready: ${res['razorpayConfigured'] == true ? 'Yes' : 'No'}';
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _healthResult = e.toString().replaceFirst('Exception: ', ''));
      }
    } finally {
      if (mounted) setState(() => _checkingServer = false);
    }
  }

  Future<void> _sendResetLink() async {
    final state = context.read<AppState>();
    final email = state.currentUser?.email ?? '';
    if (!email.contains('@')) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Sign in with a valid email to reset password.')),
      );
      return;
    }
    setState(() => _sendingReset = true);
    try {
      await state.sendPasswordReset(email);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Password reset link sent to $email.'),
            backgroundColor: ArtVerseColors.success,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(AppState.formatAuthError(e)),
            backgroundColor: ArtVerseColors.error,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _sendingReset = false);
    }
  }

  Future<void> _showChangePasswordDialog() async {
    final currentCtrl = TextEditingController();
    final newCtrl = TextEditingController();
    final confirmCtrl = TextEditingController();
    String? dialogError;
    bool saving = false;

    await showDialog<void>(
      context: context,
      builder: (dialogCtx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          backgroundColor: ArtVerseColors.bgCard,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: ArtVerseColors.border),
          ),
          title: const Text('Change Password'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: currentCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Current Password'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: newCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'New Password (min 6 chars)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: confirmCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Confirm New Password'),
                ),
                if (dialogError != null) ...[
                  const SizedBox(height: 10),
                  Text(dialogError!, style: const TextStyle(color: ArtVerseColors.error, fontSize: 12)),
                ],
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: saving ? null : () => Navigator.pop(dialogCtx),
              child: const Text('Cancel', style: TextStyle(color: ArtVerseColors.textSecondary)),
            ),
            ElevatedButton(
              onPressed: saving
                  ? null
                  : () async {
                      if (currentCtrl.text.isEmpty) {
                        setDialogState(() => dialogError = 'Enter your current password.');
                        return;
                      }
                      if (newCtrl.text.length < 6) {
                        setDialogState(() => dialogError = 'New password must be at least 6 characters.');
                        return;
                      }
                      if (newCtrl.text != confirmCtrl.text) {
                        setDialogState(() => dialogError = 'New passwords do not match.');
                        return;
                      }
                      setDialogState(() {
                        saving = true;
                        dialogError = null;
                      });
                      try {
                        await context.read<AppState>().changePassword(
                              currentPassword: currentCtrl.text,
                              newPassword: newCtrl.text,
                            );
                        if (dialogCtx.mounted) Navigator.pop(dialogCtx);
                        if (mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Password updated successfully!'),
                              backgroundColor: ArtVerseColors.success,
                            ),
                          );
                        }
                      } catch (e) {
                        setDialogState(() {
                          saving = false;
                          dialogError = AppState.formatAuthError(e);
                        });
                      }
                    },
              child: Text(saving ? 'Saving...' : 'Update'),
            ),
          ],
        ),
      ),
    );
    currentCtrl.dispose();
    newCtrl.dispose();
    confirmCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text('Profile Details', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 12),
            TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Display Name')),
            const SizedBox(height: 12),
            TextField(
              controller: _phoneCtrl,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Phone Number'),
            ),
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
            Text('Security & Password', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 6),
            Text(
              state.currentUser?.email ?? 'Not signed in',
              style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 12),
            if (state.isFirebaseAuthenticated) ...[
              if (state.hasPasswordProvider)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: OutlinedButton.icon(
                    onPressed: _showChangePasswordDialog,
                    icon: const Icon(Icons.lock_outline, size: 18),
                    label: const Text('Change Password'),
                  ),
                ),
              OutlinedButton.icon(
                onPressed: _sendingReset ? null : _sendResetLink,
                icon: const Icon(Icons.mail_lock_outlined, size: 18),
                label: Text(_sendingReset ? 'Sending link...' : 'Send Password Reset Email'),
              ),
            ] else
              const Text(
                'Sign in with Email or Google to manage your password.',
                style: TextStyle(color: ArtVerseColors.textMuted, fontSize: 12.5),
              ),
            const Divider(height: 36),
            Theme(
              data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
              child: ExpansionTile(
                tilePadding: EdgeInsets.zero,
                title: const Text('Payment Server Status', style: TextStyle(fontWeight: FontWeight.w600)),
                subtitle: const Text(
                  'Tap to test or update server connection',
                  style: TextStyle(color: ArtVerseColors.textMuted, fontSize: 12),
                ),
                children: [
                  const SizedBox(height: 6),
                  TextField(
                    controller: _apiCtrl,
                    decoration: const InputDecoration(labelText: 'Server URL'),
                  ),
                  const SizedBox(height: 10),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      onPressed: _checkingServer ? null : _testBackend,
                      child: _checkingServer
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Text('Test Connection'),
                    ),
                  ),
                  if (_healthResult != null) ...[
                    const SizedBox(height: 8),
                    Text(
                      _healthResult!,
                      style: TextStyle(
                        color: _healthResult!.startsWith('Connected')
                            ? ArtVerseColors.success
                            : ArtVerseColors.warning,
                        fontSize: 12.5,
                      ),
                    ),
                  ],
                ],
              ),
            ),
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
      ),
    );
  }
}
