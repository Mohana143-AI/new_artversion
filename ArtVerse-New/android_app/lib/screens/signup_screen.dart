import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/app_state.dart';

class SignupScreen extends StatefulWidget {
  const SignupScreen({super.key});

  @override
  State<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends State<SignupScreen> {
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _locationCtrl = TextEditingController(text: 'Chennai, India');
  final _specialtyCtrl = TextEditingController();
  final _bioCtrl = TextEditingController();
  String _role = 'customer';
  bool _loading = false;
  String? _error;

  Future<void> _submit() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await context.read<AppState>().signUpWithEmail(
            name: _nameCtrl.text,
            email: _emailCtrl.text,
            password: _passCtrl.text,
            role: _role,
            location: _locationCtrl.text,
            specialty: _role == 'creator' ? _specialtyCtrl.text : null,
            bio: _role == 'creator' ? _bioCtrl.text : null,
          );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Verification email sent. Check your inbox.')),
      );
      Navigator.pushReplacementNamed(
        context,
        _role == 'creator' ? '/creator-dashboard' : '/home',
      );
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Account')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: ['customer', 'creator'].map((role) {
                final selected = _role == role;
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
                      onPressed: () => setState(() => _role = role),
                      child: Text(role == 'customer' ? 'Customer' : 'Creator Studio'),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 16),
            TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Full Name / Studio')),
            const SizedBox(height: 12),
            TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Email Address')),
            const SizedBox(height: 12),
            TextField(controller: _locationCtrl, decoration: const InputDecoration(labelText: 'City / Location')),
            const SizedBox(height: 12),
            TextField(
              controller: _passCtrl,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Password (min 6 chars)'),
            ),
            if (_role == 'creator') ...[
              const SizedBox(height: 12),
              TextField(
                controller: _specialtyCtrl,
                decoration: const InputDecoration(labelText: 'Creative Specialty'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _bioCtrl,
                maxLines: 3,
                decoration: const InputDecoration(labelText: 'Studio Bio'),
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: 10),
              Text(_error!, style: const TextStyle(color: ArtVerseColors.error, fontSize: 12)),
            ],
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _loading ? null : _submit,
                child: Text(_loading ? 'Creating...' : 'Create Account'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
