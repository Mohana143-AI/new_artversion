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
  bool _obscurePassword = true;
  String? _error;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _locationCtrl.dispose();
    _specialtyCtrl.dispose();
    _bioCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final name = _nameCtrl.text.trim();
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;

    if (name.length < 2) {
      setState(() => _error = 'Please enter your name (at least 2 characters).');
      return;
    }
    if (email.isEmpty || !email.contains('@')) {
      setState(() => _error = 'Please enter a valid email address.');
      return;
    }
    if (pass.length < 6) {
      setState(() => _error = 'Password must be at least 6 characters.');
      return;
    }

    FocusScope.of(context).unfocus();
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await context.read<AppState>().signUpWithEmail(
            name: name,
            email: email,
            password: pass,
            role: _role,
            location: _locationCtrl.text,
            specialty: _role == 'creator' ? _specialtyCtrl.text : null,
            bio: _role == 'creator' ? _bioCtrl.text : null,
          );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Account created! Check your email inbox to verify.'),
          backgroundColor: ArtVerseColors.success,
        ),
      );
      Navigator.pushNamedAndRemoveUntil(
        context,
        _role == 'creator' ? '/creator-dashboard' : '/home',
        (_) => false,
      );
    } catch (e) {
      if (mounted) setState(() => _error = AppState.formatAuthError(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Account')),
      body: SafeArea(
        child: SingleChildScrollView(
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
                        child: Text(
                          role == 'customer' ? 'Customer' : 'Creator Studio',
                          style: TextStyle(
                            color: selected ? ArtVerseColors.pinkSecondary : Colors.white70,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _nameCtrl,
                decoration: const InputDecoration(
                  labelText: 'Full Name / Studio',
                  prefixIcon: Icon(Icons.person_outline, size: 18),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _emailCtrl,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  labelText: 'Email Address',
                  prefixIcon: Icon(Icons.email_outlined, size: 18),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _locationCtrl,
                decoration: const InputDecoration(
                  labelText: 'City / Location',
                  prefixIcon: Icon(Icons.location_on_outlined, size: 18),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _passCtrl,
                obscureText: _obscurePassword,
                decoration: InputDecoration(
                  labelText: 'Password (min 6 chars)',
                  prefixIcon: const Icon(Icons.lock_outline, size: 18),
                  suffixIcon: IconButton(
                    icon: Icon(
                      _obscurePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                      size: 18,
                      color: ArtVerseColors.textSecondary,
                    ),
                    onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                  ),
                ),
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
                const SizedBox(height: 12),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: ArtVerseColors.error.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: ArtVerseColors.error.withValues(alpha: 0.35)),
                  ),
                  child: Text(_error!, style: const TextStyle(color: ArtVerseColors.error, fontSize: 12.5)),
                ),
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
      ),
    );
  }
}
