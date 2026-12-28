import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  String _preferredRole = 'customer';
  bool _loading = false;
  String? _error;

  void _routeByRole(String role) {
    Navigator.pushReplacementNamed(
      context,
      role == 'creator' ? '/creator-dashboard' : '/home',
    );
  }

  Future<void> _googleSignIn() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final profile = await context.read<AppState>().signInWithGoogle(preferredRole: _preferredRole);
      if (mounted) _routeByRole(profile.role);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _emailSignIn() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final profile = await context.read<AppState>().signInWithEmail(
            _emailCtrl.text,
            _passCtrl.text,
          );
      if (mounted) _routeByRole(profile.role);
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = context.read<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Sign In')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Welcome back to ArtVerse', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 6),
            const Text(
              'Shared Firebase authentication across Web & Android.',
              style: TextStyle(color: ArtVerseColors.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 20),
            const Text('First-time Google role', style: TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12)),
            const SizedBox(height: 8),
            Row(
              children: ['customer', 'creator'].map((role) {
                final selected = _preferredRole == role;
                return Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(right: role == 'customer' ? 8 : 0),
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: selected
                            ? ArtVerseColors.pinkPrimary.withValues(alpha: 0.18)
                            : ArtVerseColors.bgCard,
                        side: BorderSide(
                          color: selected ? ArtVerseColors.pinkPrimary : ArtVerseColors.border,
                        ),
                      ),
                      onPressed: () => setState(() => _preferredRole = role),
                      child: Text(role == 'customer' ? 'Customer' : 'Creator'),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 14),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _loading ? null : _googleSignIn,
                icon: const Icon(Icons.account_circle_outlined),
                label: const Text('Continue with Google'),
              ),
            ),
            const SizedBox(height: 20),
            const Divider(),
            const SizedBox(height: 16),
            TextField(
              controller: _emailCtrl,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'Email Address'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _passCtrl,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Password'),
            ),
            if (_error != null) ...[
              const SizedBox(height: 10),
              Text(_error!, style: const TextStyle(color: ArtVerseColors.error, fontSize: 12)),
            ],
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: _loading ? null : _emailSignIn,
                child: _loading
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text('Sign In with Email'),
              ),
            ),
            const SizedBox(height: 22),
            const Text('Offline Sandbox Preview', style: TextStyle(color: ArtVerseColors.textMuted, fontSize: 12)),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () {
                      state.enterPreviewMode('customer');
                      _routeByRole('customer');
                    },
                    child: const Text('Preview Customer'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton(
                    onPressed: () {
                      state.enterPreviewMode('creator');
                      _routeByRole('creator');
                    },
                    child: const Text('Preview Creator'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18),
            Center(
              child: TextButton(
                onPressed: () => Navigator.pushNamed(context, '/signup'),
                child: const Text(
                  'New to ArtVerse? Create account',
                  style: TextStyle(color: ArtVerseColors.pinkPrimary),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
