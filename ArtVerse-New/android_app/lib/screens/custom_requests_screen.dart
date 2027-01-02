import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/artverse_models.dart';
import '../providers/app_state.dart';
import '../widgets/artverse_widgets.dart';

class CustomRequestsScreen extends StatefulWidget {
  final CreatorProfileModel? preselectedCreator;
  const CustomRequestsScreen({super.key, this.preselectedCreator});

  @override
  State<CustomRequestsScreen> createState() => _CustomRequestsScreenState();
}

class _CustomRequestsScreenState extends State<CustomRequestsScreen> {
  final _titleCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _budgetCtrl = TextEditingController(text: '250');
  final _styleCtrl = TextEditingController(text: 'Minimalist');
  final _deadlineCtrl = TextEditingController(text: '2027-01-25');

  CreatorProfileModel? _selectedCreator;
  CategoryModel? _selectedCategory;
  final List<String> _refImages = [];
  bool _submitting = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final state = context.read<AppState>();
    _selectedCreator ??= widget.preselectedCreator ?? state.creators.firstOrNull;
    _selectedCategory ??= state.categories.firstOrNull;
  }

  Future<void> _pickAndUploadImage() async {
    final picker = ImagePicker();
    final file = await picker.pickImage(source: ImageSource.gallery, maxWidth: 1200, imageQuality: 85);
    if (file == null || !mounted) return;
    final bytes = await File(file.path).readAsBytes();
    final dataUrl = 'data:image/jpeg;base64,${base64Encode(bytes)}';
    try {
      final url = await context.read<AppState>().api.uploadBase64Image(dataUrl);
      setState(() => _refImages.add(url));
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Upload note: $e')));
      }
    }
  }

  Future<void> _submit() async {
    if (_selectedCreator == null || _selectedCategory == null) return;
    if (_titleCtrl.text.trim().isEmpty || _descCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a project title and short description.')),
      );
      return;
    }
    final parsedBudget = int.tryParse(_budgetCtrl.text.trim()) ?? 0;
    if (parsedBudget < 50) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Minimum budget is ₹50.')),
      );
      return;
    }

    setState(() => _submitting = true);
    try {
      await context.read<AppState>().createCustomRequest(
            creator: _selectedCreator!,
            category: _selectedCategory!,
            title: _titleCtrl.text,
            description: _descCtrl.text,
            style: _styleCtrl.text,
            budget: parsedBudget,
            deadline: _deadlineCtrl.text,
            referenceImages: _refImages,
          );
      if (!mounted) return;
      _titleCtrl.clear();
      _descCtrl.clear();
      _refImages.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Custom request sent to creator!')),
      );
      Navigator.pushNamed(context, '/quotations');
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: $e')));
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    return Scaffold(
      appBar: AppBar(title: const Text('Custom Project Request')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          DropdownButtonFormField<CreatorProfileModel>(
            initialValue: _selectedCreator,
            dropdownColor: ArtVerseColors.bgElevated,
            decoration: const InputDecoration(labelText: 'Creator Studio'),
            items: state.creators
                .map((c) => DropdownMenuItem(value: c, child: Text(c.displayName)))
                .toList(),
            onChanged: (v) => setState(() => _selectedCreator = v),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<CategoryModel>(
            initialValue: _selectedCategory,
            dropdownColor: ArtVerseColors.bgElevated,
            decoration: const InputDecoration(labelText: 'Category'),
            items: state.categories
                .map((c) => DropdownMenuItem(value: c, child: Text(c.name)))
                .toList(),
            onChanged: (v) => setState(() => _selectedCategory = v),
          ),
          const SizedBox(height: 12),
          TextField(controller: _titleCtrl, decoration: const InputDecoration(labelText: 'Project Title')),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _budgetCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Budget (min ₹50)'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: TextField(
                  controller: _deadlineCtrl,
                  decoration: const InputDecoration(labelText: 'Deadline (YYYY-MM-DD)'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(controller: _styleCtrl, decoration: const InputDecoration(labelText: 'Preferred Style')),
          const SizedBox(height: 12),
          TextField(
            controller: _descCtrl,
            maxLines: 4,
            decoration: const InputDecoration(labelText: 'Brief Description & Dimensions'),
          ),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: _refImages.length >= 4 ? null : _pickAndUploadImage,
            icon: const Icon(Icons.add_photo_alternate_outlined),
            label: Text('Attach Reference Image (${_refImages.length}/4)'),
          ),
          const SizedBox(height: 18),
          ElevatedButton(
            onPressed: _submitting ? null : _submit,
            child: Text(_submitting ? 'Submitting...' : 'Send Custom Brief'),
          ),
          const SizedBox(height: 24),
          Text('Your Submitted Briefs (${state.requests.length})',
              style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          ...state.requests.map(
            (r) => Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: ArtVerseColors.bgCard,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: ArtVerseColors.border),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(r.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text(
                          '${r.creatorName} · ₹${r.budget}',
                          style: const TextStyle(color: ArtVerseColors.textSecondary, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                  StatusPill(status: r.status),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
