import 'dart:async';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:google_sign_in/google_sign_in.dart';
import '../core/config.dart';
import '../models/artverse_models.dart';
import '../services/api_service.dart';

class AppState extends ChangeNotifier {
  late final FirebaseFirestore _db;
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final ApiService api = ApiService(baseUrl: ArtVerseConfig.defaultApiBaseUrl);

  User? _fbUser;
  UserProfileModel? currentUser;
  bool isFirebaseAuthenticated = false;
  bool authReady = false;
  bool _manualAuthInProgress = false;
  final Map<String, Future<UserProfileModel>> _inFlightProfileSync = {};

  List<CategoryModel> categories = _seedCategories;
  List<CreatorProfileModel> creators = _seedCreators;
  List<ArtworkModel> artworks = _seedArtworks;
  List<CustomRequestModel> requests = [];
  List<QuotationModel> quotations = [];
  List<OrderModel> orders = [];
  List<NotificationModel> notifications = [];
  List<ReviewModel> reviews = [];
  Set<String> wishlistArtworkIds = {};
  Set<String> wishlistCreatorIds = {};

  final List<StreamSubscription> _publicSubs = [];
  final List<StreamSubscription> _userSubs = [];

  AppState() {
    _db = FirebaseFirestore.instanceFor(
      app: Firebase.app(),
      databaseId: ArtVerseConfig.firestoreDatabaseId,
    );
    _init();
  }

  void _init() {
    _listenPublicCatalog();
    _auth.authStateChanges().listen((user) async {
      _fbUser = user;
      authReady = true;
      if (user == null) {
        _clearUserListeners();
        isFirebaseAuthenticated = false;
        currentUser = null;
        requests = [];
        quotations = [];
        orders = [];
        notifications = [];
        wishlistArtworkIds = {};
        wishlistCreatorIds = {};
        notifyListeners();
        return;
      }
      isFirebaseAuthenticated = true;
      if (!_manualAuthInProgress) {
        await _ensureUserProfile(user);
        _listenUserCollections();
      }
      notifyListeners();
    });
  }

  void updateApiBaseUrl(String nextUrl) {
    api.baseUrl = nextUrl.trim();
    notifyListeners();
  }

  void _listenPublicCatalog() {
    _publicSubs.add(
      _db.collection('categories').limit(50).snapshots().listen((snap) {
        if (snap.docs.isNotEmpty) {
          categories = snap.docs.map((d) => CategoryModel.fromMap(d.data())).toList();
          notifyListeners();
        }
      }, onError: (_) {}),
    );
    _publicSubs.add(
      _db.collection('creatorProfiles').limit(50).snapshots().listen((snap) {
        if (snap.docs.isNotEmpty) {
          creators = snap.docs.map((d) => CreatorProfileModel.fromMap(d.data())).toList();
          notifyListeners();
        }
      }, onError: (_) {}),
    );
    _publicSubs.add(
      _db.collection('artworks').limit(50).snapshots().listen((snap) {
        if (snap.docs.isNotEmpty) {
          artworks = snap.docs.map((d) => ArtworkModel.fromMap(d.data())).toList();
          notifyListeners();
        }
      }, onError: (_) {}),
    );
    _publicSubs.add(
      _db.collection('reviews').limit(50).snapshots().listen((snap) {
        if (snap.docs.isNotEmpty) {
          reviews = snap.docs.map((d) => ReviewModel.fromMap(d.data())).toList();
          notifyListeners();
        }
      }, onError: (_) {}),
    );
  }

  void _clearUserListeners() {
    for (final s in _userSubs) {
      s.cancel();
    }
    _userSubs.clear();
  }

  void _listenUserCollections() {
    _clearUserListeners();
    final user = currentUser;
    if (user == null || !isFirebaseAuthenticated) return;
    final uid = user.uid;
    final isCreator = user.role == 'creator';
    final isAdmin = user.role == 'admin';

    _userSubs.add(
      _db.collection('wishlists').where('userId', isEqualTo: uid).limit(50).snapshots().listen((snap) {
        final artIds = <String>{};
        final crIds = <String>{};
        for (final doc in snap.docs) {
          final data = doc.data();
          if (data['itemType'] == 'artwork') {
            artIds.add(data['itemId'].toString());
          } else if (data['itemType'] == 'creator') {
            crIds.add(data['itemId'].toString());
          }
        }
        wishlistArtworkIds = artIds;
        wishlistCreatorIds = crIds;
        notifyListeners();
      }, onError: (_) {}),
    );

    _userSubs.add(
      _db
          .collection('notifications')
          .where('userId', isEqualTo: uid)
          .limit(50)
          .snapshots()
          .listen((snap) {
        notifications = snap.docs
            .map((d) => NotificationModel.fromMap(d.data()))
            .toList()
          ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
        notifyListeners();
      }, onError: (_) {}),
    );

    final reqRef = isAdmin
        ? _db.collection('customRequests').limit(50)
        : isCreator
            ? _db.collection('customRequests').where('creatorUid', isEqualTo: uid).limit(50)
            : _db.collection('customRequests').where('customerId', isEqualTo: uid).limit(50);

    _userSubs.add(
      reqRef.snapshots().listen((snap) {
        requests = snap.docs.map((d) => CustomRequestModel.fromMap(d.data())).toList();
        notifyListeners();
      }, onError: (_) {}),
    );

    final qtRef = isAdmin
        ? _db.collection('quotations').limit(50)
        : isCreator
            ? _db.collection('quotations').where('creatorUid', isEqualTo: uid).limit(50)
            : _db.collection('quotations').where('customerId', isEqualTo: uid).limit(50);

    _userSubs.add(
      qtRef.snapshots().listen((snap) {
        quotations = snap.docs.map((d) => QuotationModel.fromMap(d.data())).toList();
        notifyListeners();
      }, onError: (_) {}),
    );

    final ordRef = isAdmin
        ? _db.collection('orders').limit(50)
        : isCreator
            ? _db.collection('orders').where('creatorUid', isEqualTo: uid).limit(50)
            : _db.collection('orders').where('customerId', isEqualTo: uid).limit(50);

    _userSubs.add(
      ordRef.snapshots().listen((snap) {
        orders = snap.docs.map((d) => OrderModel.fromMap(d.data())).toList();
        notifyListeners();
      }, onError: (_) {}),
    );
  }

  Future<UserProfileModel> _ensureUserProfile(
    User fbUser, {
    String preferredRole = 'customer',
    String? name,
    String? specialty,
    String? bio,
    String? location,
  }) {
    final existing = _inFlightProfileSync[fbUser.uid];
    if (existing != null) return existing;

    final future = () async {
      final snap = await _db.collection('users').doc(fbUser.uid).get();
      if (snap.exists && snap.data() != null) {
        currentUser = UserProfileModel.fromMap(snap.data()!);
        return currentUser!;
      }

      final isAdmin =
          fbUser.email?.toLowerCase() == ArtVerseConfig.adminEmail && fbUser.emailVerified;
      final assignedRole = isAdmin
          ? 'admin'
          : preferredRole == 'creator'
              ? 'creator'
              : 'customer';
      final rawName = (name ?? fbUser.displayName ?? fbUser.email?.split('@').first ?? 'ArtVerse Member').trim();
      final safeName = rawName.length >= 2 ? rawName : 'ArtVerse Member';
      final rawSpecialty = (specialty ?? 'Custom Art & Design').trim();
      final safeSpecialty = rawSpecialty.length >= 2 ? rawSpecialty : 'Custom Art & Design';

      final now = DateTime.now().toIso8601String();
      final profile = UserProfileModel(
        uid: fbUser.uid,
        name: safeName,
        email: fbUser.email ?? '',
        role: assignedRole,
        avatarUrl: fbUser.photoURL ?? '',
        location: (location ?? 'India').trim(),
        isActive: true,
        emailVerified: fbUser.emailVerified,
        createdAt: now,
      );

      if (fbUser.emailVerified) {
        await _db.collection('users').doc(fbUser.uid).set(profile.toMap());
        if (assignedRole == 'creator') {
          final creatorId = 'cr_${fbUser.uid}';
          final existingCreator = await _db.collection('creatorProfiles').doc(creatorId).get();
          if (!existingCreator.exists) {
            await _db.collection('creatorProfiles').doc(creatorId).set({
              'id': creatorId,
              'userId': fbUser.uid,
              'displayName': profile.name,
              'headline': safeSpecialty,
              'bio': (bio ?? 'Accepting bespoke custom commissions on ArtVerse.').trim(),
              'specialty': safeSpecialty,
              'categories': ['cat_digital'],
              'styles': ['Minimalist', 'Editorial'],
              'minBudget': 50,
              'maxBudget': 10000,
              'avgDeliveryDays': 10,
              'avatarUrl': profile.avatarUrl,
              'coverUrl': '',
              'location': profile.location,
              'ratingAvg': 5.0,
              'reviewCount': 0,
              'completedOrders': 0,
              'isVerified': false,
              'isAvailable': true,
              'createdAt': now,
            });
          }
        }
      }

      currentUser = profile;
      return profile;
    }();

    _inFlightProfileSync[fbUser.uid] = future;
    future.whenComplete(() => _inFlightProfileSync.remove(fbUser.uid));
    return future;
  }

  Future<UserProfileModel> signInWithGoogle({String preferredRole = 'customer'}) async {
    _manualAuthInProgress = true;
    try {
      final googleSignIn = GoogleSignIn(
        scopes: const ['email', 'profile'],
        serverClientId: ArtVerseConfig.googleWebClientId,
      );
      final googleUser = await googleSignIn.signIn();
      if (googleUser == null) throw Exception('Google Sign-In cancelled.');
      final googleAuth = await googleUser.authentication;
      if (googleAuth.idToken == null || googleAuth.idToken!.isEmpty) {
        throw Exception(
          'Google Sign-In missing idToken. Add Android app (com.artverse.marketplace) + debug SHA-1 in Firebase Console (artverse-7a5a3).',
        );
      }
      final cred = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );
      final userCred = await _auth.signInWithCredential(cred);
      final profile = await _ensureUserProfile(userCred.user!, preferredRole: preferredRole);
      _listenUserCollections();
      notifyListeners();
      return profile;
    } catch (e) {
      final msg = e.toString();
      if (msg.contains('ApiException: 10') || msg.contains('sign_in_failed')) {
        throw Exception(
          'Google Sign-In config missing (ApiException 10). Register com.artverse.marketplace + APK SHA-1 fingerprint in Firebase Console -> artverse-7a5a3, or use Email/Password sign-in.',
        );
      }
      rethrow;
    } finally {
      _manualAuthInProgress = false;
    }
  }

  Future<UserProfileModel> signInWithEmail(String email, String password) async {
    _manualAuthInProgress = true;
    try {
      final userCred = await _auth.signInWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      final profile = await _ensureUserProfile(userCred.user!);
      _listenUserCollections();
      notifyListeners();
      return profile;
    } finally {
      _manualAuthInProgress = false;
    }
  }

  Future<UserProfileModel> signUpWithEmail({
    required String name,
    required String email,
    required String password,
    required String role,
    String? location,
    String? specialty,
    String? bio,
  }) async {
    _manualAuthInProgress = true;
    try {
      final userCred = await _auth.createUserWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      await userCred.user!.updateDisplayName(name.trim());
      await userCred.user!.sendEmailVerification();
      final profile = await _ensureUserProfile(
        userCred.user!,
        preferredRole: role,
        name: name,
        location: location,
        specialty: specialty,
        bio: bio,
      );
      _listenUserCollections();
      notifyListeners();
      return profile;
    } finally {
      _manualAuthInProgress = false;
    }
  }

  Future<void> sendPasswordReset(String email) async {
    await _auth.sendPasswordResetEmail(email: email.trim());
  }

  bool get hasPasswordProvider {
    final u = _auth.currentUser;
    if (u == null) return false;
    return u.providerData.any((p) => p.providerId == 'password');
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    final u = _auth.currentUser;
    if (u == null || u.email == null || u.email!.isEmpty) {
      throw Exception('Please sign in again before changing your password.');
    }
    final cred = EmailAuthProvider.credential(
      email: u.email!,
      password: currentPassword,
    );
    await u.reauthenticateWithCredential(cred);
    await u.updatePassword(newPassword);
  }

  static String formatAuthError(Object error) {
    final raw = error.toString();
    final lower = raw.toLowerCase();
    if (lower.contains('channel-error') || lower.contains('pigeon')) {
      return 'Please enter both your email address and password.';
    }
    if (lower.contains('invalid-credential') || lower.contains('wrong-password')) {
      return 'Incorrect email or password. If you signed up with Google, tap "Forgot / Reset Password?" below to create a password.';
    }
    if (lower.contains('user-not-found')) {
      return 'No account found with this email. Tap "Create account" below to sign up.';
    }
    if (lower.contains('email-already-in-use')) {
      return 'An account already exists with this email. Please sign in or reset your password.';
    }
    if (lower.contains('weak-password')) {
      return 'Password is too weak. Use at least 6 characters.';
    }
    if (lower.contains('invalid-email')) {
      return 'Please enter a valid email address.';
    }
    if (lower.contains('too-many-requests')) {
      return 'Too many attempts. Please wait a minute and try again.';
    }
    if (lower.contains('network-request-failed')) {
      return 'No internet connection. Please check your network and retry.';
    }
    if (lower.contains('operation-not-allowed')) {
      return 'Email login is currently disabled. Please use Continue with Google.';
    }
    if (lower.contains('requires-recent-login')) {
      return 'For security, please sign out and sign in again before changing your password.';
    }
    return raw.replaceFirst('Exception: ', '');
  }

  Future<bool> refreshVerification() async {
    final u = _auth.currentUser;
    if (u == null) return false;
    await u.reload();
    _fbUser = _auth.currentUser;
    if (_fbUser?.emailVerified == true) {
      await _ensureUserProfile(_fbUser!, preferredRole: currentUser?.role ?? 'customer');
      _listenUserCollections();
      notifyListeners();
      return true;
    }
    return false;
  }

  // Offline/Demo preview mode (only when FirebaseAuth isn't signed in)
  void enterPreviewMode(String role) {
    isFirebaseAuthenticated = false;
    currentUser = UserProfileModel(
      uid: role == 'creator' ? 'creator_kavya' : 'cust_ananya',
      name: role == 'creator' ? 'Kavya Natarajan' : 'Ananya Krishnan',
      email: role == 'creator' ? 'kavya.atelier@artverse.demo' : 'ananya.k@artverse.demo',
      role: role,
      location: role == 'creator' ? 'Bengaluru, India' : 'Chennai, India',
      isActive: true,
      emailVerified: true,
      createdAt: DateTime.now().toIso8601String(),
    );
    requests = _seedRequests;
    quotations = _seedQuotations;
    orders = _seedOrders;
    notifications = _seedNotifications(currentUser!.uid);
    notifyListeners();
  }

  Future<void> logout() async {
    await _auth.signOut();
    _clearUserListeners();
    isFirebaseAuthenticated = false;
    currentUser = null;
    requests = [];
    quotations = [];
    orders = [];
    notifications = [];
    notifyListeners();
  }

  bool get emailVerificationPending => _fbUser != null && !_fbUser!.emailVerified;

  int get unreadNotificationCount =>
      notifications.where((n) => n.userId == currentUser?.uid && !n.isRead).length;

  Future<void> toggleWishlist(String itemType, String itemId) async {
    final user = currentUser;
    if (user == null) return;
    final docId = '${user.uid}_$itemId';
    final isAdded = itemType == 'artwork'
        ? wishlistArtworkIds.contains(itemId)
        : wishlistCreatorIds.contains(itemId);

    if (isAdded) {
      if (itemType == 'artwork') {
        wishlistArtworkIds.remove(itemId);
      } else {
        wishlistCreatorIds.remove(itemId);
      }
      notifyListeners();
      if (_fbUser?.emailVerified == true) {
        await _db.collection('wishlists').doc(docId).delete();
      }
    } else {
      if (itemType == 'artwork') {
        wishlistArtworkIds.add(itemId);
      } else {
        wishlistCreatorIds.add(itemId);
      }
      notifyListeners();
      if (_fbUser?.emailVerified == true) {
        await _db.collection('wishlists').doc(docId).set({
          'id': docId,
          'userId': user.uid,
          'itemType': itemType,
          'itemId': itemId,
          'createdAt': DateTime.now().toIso8601String(),
        });
      }
    }
  }

  Future<void> createCustomRequest({
    required CreatorProfileModel creator,
    required CategoryModel category,
    required String title,
    required String description,
    required String style,
    required int budget,
    required String deadline,
    List<String> referenceImages = const [],
  }) async {
    final user = currentUser;
    if (user == null) throw Exception('Please sign in first.');
    final now = DateTime.now().toIso8601String();
    final id = 'req_${DateTime.now().millisecondsSinceEpoch}';
    final payload = {
      'id': id,
      'customerId': user.uid,
      'customerName': user.name,
      'creatorId': creator.id,
      'creatorUid': creator.userId,
      'creatorName': creator.displayName,
      'title': title.trim(),
      'description': description.trim(),
      'categoryId': category.id,
      'categoryName': category.name,
      'preferredStyle': style,
      'budget': budget,
      'deadline': deadline,
      'referenceImages': referenceImages.take(4).toList(),
      'status': 'pending',
      'createdAt': now,
      'updatedAt': now,
    };

    if (_fbUser?.emailVerified == true) {
      await _db.collection('customRequests').doc(id).set(payload);
      await _pushNotification(
        userId: creator.userId,
        type: 'request',
        title: 'New Custom Project Request',
        message: '${user.name} requested "$title" (₹$budget).',
        linkTo: '/quotations',
      );
    } else {
      requests = [CustomRequestModel.fromMap(payload), ...requests];
      notifyListeners();
    }
  }

  Future<void> sendQuotation({
    required CustomRequestModel request,
    required int amount,
    required int estimatedDays,
    required String description,
    required List<MilestoneModel> milestones,
  }) async {
    final now = DateTime.now().toIso8601String();
    final id = 'qt_${DateTime.now().millisecondsSinceEpoch}';
    final version = quotations.where((q) => q.requestId == request.id).length + 1;
    final payload = {
      'id': id,
      'requestId': request.id,
      'requestTitle': request.title,
      'customerId': request.customerId,
      'customerName': request.customerName,
      'creatorId': request.creatorId,
      'creatorUid': request.creatorUid,
      'creatorName': request.creatorName,
      'amount': amount,
      'currency': 'INR',
      'description': description,
      'estimatedDays': estimatedDays,
      'milestones': milestones.map((m) => m.toMap()).toList(),
      'version': version,
      'status': 'sent',
      'createdAt': now,
      'updatedAt': now,
    };

    if (_fbUser?.emailVerified == true) {
      await _db.collection('quotations').doc(id).set(payload);
      await _db.collection('customRequests').doc(request.id).update({
        'status': 'quoted',
        'updatedAt': now,
      });
      await _pushNotification(
        userId: request.customerId,
        type: 'quotation',
        title: 'Quotation v$version Received',
        message: '${request.creatorName} quoted ₹$amount for "${request.title}".',
        linkTo: '/quotations',
      );
    } else {
      quotations = [QuotationModel.fromMap(payload), ...quotations];
      notifyListeners();
    }
  }

  Future<void> respondToQuotation(
    QuotationModel quote,
    String action, {
    String? revisionNote,
  }) async {
    final now = DateTime.now().toIso8601String();
    final qStatus = action == 'accept'
        ? 'accepted'
        : action == 'reject'
            ? 'rejected'
            : 'revision_requested';
    final rStatus = action == 'accept'
        ? 'payment_pending'
        : action == 'reject'
            ? 'rejected'
            : 'revision_requested';

    if (_fbUser?.emailVerified == true) {
      await _db.collection('quotations').doc(quote.id).update({
        'status': qStatus,
        'revisionNote': revisionNote ?? quote.revisionNote ?? '',
        'updatedAt': now,
      });
      await _db.collection('customRequests').doc(quote.requestId).update({
        'status': rStatus,
        'updatedAt': now,
      });
      await _pushNotification(
        userId: quote.creatorUid,
        type: 'quotation',
        title: action == 'accept'
            ? 'Quotation Accepted — Payment Pending'
            : action == 'reject'
                ? 'Quotation Declined'
                : 'Revision Requested',
        message: revisionNote ?? '${quote.customerName} updated quotation for "${quote.requestTitle}".',
        linkTo: '/quotations',
      );
    }
  }

  Future<OrderModel> finalizeVerifiedPayment({
    required QuotationModel quotation,
    required String razorpayOrderId,
    required String razorpayPaymentId,
  }) async {
    final now = DateTime.now().toIso8601String();
    final orderId = 'ord_${DateTime.now().millisecondsSinceEpoch}';
    final paymentId = 'pay_${DateTime.now().millisecondsSinceEpoch}';

    final orderMilestones = quotation.milestones.asMap().entries.map((entry) {
      final m = entry.value;
      return MilestoneModel(
        id: m.id,
        title: m.title,
        description: m.description,
        percentage: m.percentage,
        dueDays: m.dueDays,
        status: entry.key == 0 ? 'in_progress' : 'pending',
      );
    }).toList();

    final orderDoc = {
      'id': orderId,
      'requestId': quotation.requestId,
      'quotationId': quotation.id,
      'customerId': quotation.customerId,
      'customerName': quotation.customerName,
      'creatorId': quotation.creatorId,
      'creatorUid': quotation.creatorUid,
      'creatorName': quotation.creatorName,
      'title': quotation.requestTitle,
      'totalAmount': quotation.amount,
      'currency': 'INR',
      'paymentStatus': 'paid',
      'orderStatus': 'in_progress',
      'milestones': orderMilestones.map((m) => m.toMap()).toList(),
      'createdAt': now,
      'updatedAt': now,
    };

    final paymentDoc = {
      'id': paymentId,
      'orderId': orderId,
      'quotationId': quotation.id,
      'customerId': quotation.customerId,
      'creatorId': quotation.creatorId,
      'creatorUid': quotation.creatorUid,
      'razorpayOrderId': razorpayOrderId,
      'razorpayPaymentId': razorpayPaymentId,
      'signatureVerified': true,
      'amount': quotation.amount,
      'currency': 'INR',
      'status': 'paid',
      'createdAt': now,
    };

    if (_fbUser?.emailVerified == true) {
      await _db.collection('orders').doc(orderId).set(orderDoc);
      await _db.collection('payments').doc(paymentId).set(paymentDoc);
      await _db.collection('customRequests').doc(quotation.requestId).update({
        'status': 'in_progress',
        'updatedAt': now,
      });
      await _pushNotification(
        userId: quotation.creatorUid,
        type: 'payment',
        title: 'Payment Verified — Order Started',
        message: '₹${quotation.amount} verified for "${quotation.requestTitle}".',
        linkTo: '/orders/$orderId',
      );
    }
    return OrderModel.fromMap(orderDoc);
  }

  Stream<List<OrderUpdateModel>> watchOrderUpdates(String orderId) {
    return _db
        .collection('orders')
        .doc(orderId)
        .collection('updates')
        .limit(50)
        .snapshots()
        .map((snap) => snap.docs
            .map((d) => OrderUpdateModel.fromMap(d.data()))
            .toList()
          ..sort((a, b) => b.createdAt.compareTo(a.createdAt)));
  }

  Future<void> postOrderUpdate({
    required OrderModel order,
    required String milestoneId,
    required String milestoneStatus,
    required String note,
    String? imageUrl,
  }) async {
    final now = DateTime.now().toIso8601String();
    final updId = 'upd_${DateTime.now().millisecondsSinceEpoch}';
    final nextMilestones = order.milestones.map((m) {
      final st = m.id == milestoneId ? milestoneStatus : m.status;
      return MilestoneModel(
        id: m.id,
        title: m.title,
        description: m.description,
        percentage: m.percentage,
        dueDays: m.dueDays,
        status: st,
      );
    }).toList();

    final allDone = nextMilestones.every((m) => m.status == 'completed');
    final nextOrderStatus = allDone ? 'completed' : order.orderStatus;
    final milestone = order.milestones.firstWhere(
      (m) => m.id == milestoneId,
      orElse: () => order.milestones.first,
    );

    if (_fbUser?.emailVerified == true) {
      await _db.collection('orders').doc(order.id).update({
        'milestones': nextMilestones.map((m) => m.toMap()).toList(),
        'orderStatus': nextOrderStatus,
        'updatedAt': now,
      });
      await _db.collection('orders').doc(order.id).collection('updates').doc(updId).set({
        'id': updId,
        'orderId': order.id,
        'authorId': currentUser?.uid ?? order.creatorUid,
        'authorName': order.creatorName,
        'milestoneTitle': milestone.title,
        'note': note.trim(),
        if (imageUrl != null && imageUrl.isNotEmpty) 'imageUrl': imageUrl,
        'createdAt': now,
      });
      await _pushNotification(
        userId: order.customerId,
        type: 'milestone',
        title: 'Milestone Updated: ${milestone.title}',
        message: note.trim(),
        linkTo: '/orders/${order.id}',
      );
    }
  }

  Future<void> markOrderDelivered(OrderModel order, String deliveryNote) async {
    final now = DateTime.now().toIso8601String();
    final doneMilestones = order.milestones
        .map((m) => MilestoneModel(
              id: m.id,
              title: m.title,
              description: m.description,
              percentage: m.percentage,
              dueDays: m.dueDays,
              status: 'completed',
            ).toMap())
        .toList();
    if (_fbUser?.emailVerified == true) {
      await _db.collection('orders').doc(order.id).update({
        'orderStatus': 'delivered',
        'deliveryNote': deliveryNote.trim(),
        'milestones': doneMilestones,
        'updatedAt': now,
      });
      await _pushNotification(
        userId: order.customerId,
        type: 'delivery',
        title: 'Final Delivery Submitted',
        message: '${order.creatorName} delivered "${order.title}". Please confirm.',
        linkTo: '/orders/${order.id}',
      );
    }
  }

  Future<void> confirmDelivery(OrderModel order) async {
    final now = DateTime.now().toIso8601String();
    if (_fbUser?.emailVerified == true) {
      await _db.collection('orders').doc(order.id).update({
        'customerConfirmedAt': now,
        'updatedAt': now,
      });
      await _pushNotification(
        userId: order.creatorUid,
        type: 'delivery',
        title: 'Customer Confirmed Delivery',
        message: '${order.customerName} confirmed receipt of "${order.title}".',
        linkTo: '/orders/${order.id}',
      );
    }
  }

  Future<void> submitReview({
    required OrderModel order,
    required int rating,
    required String comment,
  }) async {
    final user = currentUser;
    if (user == null) return;
    final id = 'rev_${DateTime.now().millisecondsSinceEpoch}';
    final now = DateTime.now().toIso8601String();
    if (_fbUser?.emailVerified == true) {
      await _db.collection('reviews').doc(id).set({
        'id': id,
        'orderId': order.id,
        'customerId': user.uid,
        'customerName': user.name,
        'creatorId': order.creatorId,
        'creatorName': order.creatorName,
        'rating': rating,
        'comment': comment.trim(),
        'isModerated': false,
        'createdAt': now,
      });
    }
  }

  Future<void> markNotificationRead(String id) async {
    if (_fbUser?.emailVerified == true) {
      await _db.collection('notifications').doc(id).update({'isRead': true});
    }
  }

  Future<void> updateUserProfile({
    required String name,
    required String phone,
    required String location,
  }) async {
    final user = currentUser;
    if (user == null) return;
    if (_fbUser?.emailVerified == true) {
      await _db.collection('users').doc(user.uid).update({
        'name': name.trim(),
        'phone': phone.trim(),
        'location': location.trim(),
        'updatedAt': DateTime.now().toIso8601String(),
      });
    }
    currentUser = UserProfileModel(
      uid: user.uid,
      name: name.trim(),
      email: user.email,
      phone: phone.trim(),
      role: user.role,
      avatarUrl: user.avatarUrl,
      location: location.trim(),
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    );
    notifyListeners();
  }

  Future<void> _pushNotification({
    required String userId,
    required String type,
    required String title,
    required String message,
    required String linkTo,
  }) async {
    final id = 'notif_${DateTime.now().millisecondsSinceEpoch}';
    await _db.collection('notifications').doc(id).set({
      'id': id,
      'userId': userId,
      'type': type,
      'title': title,
      'message': message,
      'linkTo': linkTo,
      'isRead': false,
      'createdAt': DateTime.now().toIso8601String(),
    });
  }

  // Fallback curated catalog starting from ₹50 with bundled real artwork images
  static final List<CategoryModel> _seedCategories = [
    CategoryModel(
      id: 'cat_digital',
      name: 'Digital Illustration',
      slug: 'digital-illustration',
      description: 'Quick sketches, avatars, portraits & custom digital art.',
      startingBudget: 50,
      accentLabel: 'From ₹50 · Sketches & Portraits',
    ),
    CategoryModel(
      id: 'cat_brand',
      name: 'Brand & Print Identity',
      slug: 'brand-identity',
      description: 'Logos, visiting cards, posters & minimal stationery.',
      startingBudget: 199,
      accentLabel: 'From ₹199 · Logos & Posters',
    ),
    CategoryModel(
      id: 'cat_ceramics',
      name: 'Handcrafted Ceramics',
      slug: 'handcrafted-ceramics',
      description: 'Mini clay decor, cups, stoneware vessels & gifts.',
      startingBudget: 299,
      accentLabel: 'From ₹299 · Clay & Gifts',
    ),
    CategoryModel(
      id: 'cat_sculpture',
      name: '3D & Kinetic Sculpture',
      slug: '3d-kinetic-sculpture',
      description: '3D models, custom renders & sculptural desk pieces.',
      startingBudget: 499,
      accentLabel: 'From ₹499 · 3D & Decor',
    ),
  ];

  static final List<CreatorProfileModel> _seedCreators = [
    CreatorProfileModel(
      id: 'cr_kavya',
      userId: 'creator_kavya',
      displayName: 'Kavya Natarajan',
      headline: 'Portraitist & Digital Sketch Artist',
      bio: 'Clean digital avatars, line-art portraits, and framed editorial illustrations starting from ₹50.',
      specialty: 'Digital Illustration & Portraits',
      minBudget: 50,
      maxBudget: 5000,
      avgDeliveryDays: 3,
      location: 'Bengaluru, India',
      ratingAvg: 4.9,
      reviewCount: 38,
      completedOrders: 64,
      isVerified: true,
    ),
    CreatorProfileModel(
      id: 'cr_devon',
      userId: 'creator_devon',
      displayName: 'Vikramaditya Studio',
      headline: 'Logos, Posters & Print Designer',
      bio: 'Affordable minimal logos, event invites, stationery suites, and social kits for creators and small shops.',
      specialty: 'Brand Systems & Posters',
      minBudget: 149,
      maxBudget: 8000,
      avgDeliveryDays: 5,
      location: 'Mumbai, India',
      ratingAvg: 4.8,
      reviewCount: 27,
      completedOrders: 41,
      isVerified: true,
    ),
    CreatorProfileModel(
      id: 'cr_meera',
      userId: 'creator_meera',
      displayName: 'Meera Clayworks',
      headline: 'Handcrafted Clay & Glaze Studio',
      bio: 'Handmade matte clay trinket trays, mini vases, and custom gift vessels fired in small batches.',
      specialty: 'Bespoke Ceramics',
      minBudget: 299,
      maxBudget: 6000,
      avgDeliveryDays: 7,
      location: 'Pondicherry, India',
      ratingAvg: 4.9,
      reviewCount: 19,
      completedOrders: 29,
      isVerified: true,
    ),
  ];

  static final List<ArtworkModel> _seedArtworks = [
    ArtworkModel(
      id: 'art_1',
      creatorId: 'cr_kavya',
      ownerUid: 'creator_kavya',
      creatorName: 'Kavya Natarajan',
      title: 'Minimal Digital Sketch',
      description: 'Clean custom line-art avatar or quick digital portrait delivered in HD PNG/JPG format.',
      categoryId: 'cat_digital',
      categoryName: 'Digital Illustration',
      style: 'Minimal',
      medium: 'Digital Sketch',
      dimensions: '2048 × 2048 px',
      price: 50,
      deliveryDays: 2,
      imageUrl: 'assets/images/art_digital_portrait.jpg',
    ),
    ArtworkModel(
      id: 'art_2',
      creatorId: 'cr_devon',
      ownerUid: 'creator_devon',
      creatorName: 'Vikramaditya Studio',
      title: 'Rose Editorial Poster',
      description: 'Minimal black & pink poster, album cover, or custom greeting card ready for print and social sharing.',
      categoryId: 'cat_brand',
      categoryName: 'Brand & Print Identity',
      style: 'Editorial',
      medium: 'Digital Print File',
      dimensions: 'A4 / Instagram HD',
      price: 149,
      deliveryDays: 3,
      imageUrl: 'assets/images/art_brand_editorial.jpg',
    ),
    ArtworkModel(
      id: 'art_3',
      creatorId: 'cr_meera',
      ownerUid: 'creator_meera',
      creatorName: 'Meera Clayworks',
      title: 'Blush Clay Mini Vessel',
      description: 'Hand-shaped matte black mini stoneware vase with blush crystalline glaze rim.',
      categoryId: 'cat_ceramics',
      categoryName: 'Handcrafted Ceramics',
      style: 'Tactile',
      medium: 'Black Stoneware',
      dimensions: '14 cm H',
      price: 299,
      deliveryDays: 6,
      imageUrl: 'assets/images/art_ceramic_vessel.jpg',
    ),
    ArtworkModel(
      id: 'art_4',
      creatorId: 'cr_kavya',
      ownerUid: 'creator_kavya',
      creatorName: 'Kavya Natarajan',
      title: 'Nocturne Rim Portrait',
      description: 'Detailed digital charcoal portrait accented with warm rose-pink lighting for prints & gifts.',
      categoryId: 'cat_digital',
      categoryName: 'Digital Illustration',
      style: 'Charcoal',
      medium: 'Digital Charcoal Print',
      dimensions: '12 × 18 in HD',
      price: 499,
      deliveryDays: 4,
      imageUrl: 'assets/images/creator_studio_portrait.jpg',
    ),
    ArtworkModel(
      id: 'art_5',
      creatorId: 'cr_devon',
      ownerUid: 'creator_devon',
      creatorName: 'Vikramaditya Studio',
      title: '3D Glass Sculpture Study',
      description: 'Custom frosted glass and rose-light 3D render suitable for banners, wallpapers, and showcases.',
      categoryId: 'cat_sculpture',
      categoryName: '3D & Kinetic Sculpture',
      style: 'Modern',
      medium: '4K 3D Render',
      dimensions: '4096 × 2304 px',
      price: 799,
      deliveryDays: 5,
      imageUrl: 'assets/images/art_3d_sculpture.jpg',
    ),
    ArtworkModel(
      id: 'art_6',
      creatorId: 'cr_kavya',
      ownerUid: 'creator_kavya',
      creatorName: 'Kavya Natarajan',
      title: 'Atelier Rose Cover Art',
      description: 'Custom abstract dark & blush composition designed for music covers, reels, and studio headers.',
      categoryId: 'cat_digital',
      categoryName: 'Digital Illustration',
      style: 'Abstract',
      medium: 'Digital Illustration',
      dimensions: '3000 × 3000 px',
      price: 199,
      deliveryDays: 3,
      imageUrl: 'assets/images/hero_atelier.jpg',
    ),
  ];

  static final List<CustomRequestModel> _seedRequests = [
    CustomRequestModel(
      id: 'req_101',
      customerId: 'cust_ananya',
      customerName: 'Ananya Krishnan',
      creatorId: 'cr_kavya',
      creatorUid: 'creator_kavya',
      creatorName: 'Kavya Natarajan',
      title: 'Custom Minimal Portrait Avatar',
      description: 'Clean black & pink digital portrait for my profile and printable gift card.',
      categoryId: 'cat_digital',
      categoryName: 'Digital Illustration',
      preferredStyle: 'Minimal',
      budget: 250,
      deadline: '2027-01-20',
      status: 'quoted',
      createdAt: '2027-01-01T10:15:00Z',
    ),
  ];

  static final List<QuotationModel> _seedQuotations = [
    QuotationModel(
      id: 'qt_201',
      requestId: 'req_101',
      requestTitle: 'Custom Minimal Portrait Avatar',
      customerId: 'cust_ananya',
      customerName: 'Ananya Krishnan',
      creatorId: 'cr_kavya',
      creatorUid: 'creator_kavya',
      creatorName: 'Kavya Natarajan',
      amount: 199,
      description: 'Rough sketch preview, clean HD final portrait, and 1 quick revision.',
      estimatedDays: 3,
      milestones: [
        MilestoneModel(
          id: 'ms_1',
          title: 'Initial Sketch Preview',
          description: 'Quick line sketch for approval',
          percentage: 40,
          dueDays: 1,
          status: 'pending',
        ),
        MilestoneModel(
          id: 'ms_2',
          title: 'Final Shading & Colors',
          description: 'Finished high-res artwork',
          percentage: 60,
          dueDays: 3,
          status: 'pending',
        ),
      ],
      status: 'sent',
    ),
  ];

  static final List<OrderModel> _seedOrders = [
    OrderModel(
      id: 'ord_501',
      requestId: 'req_099',
      quotationId: 'qt_199',
      customerId: 'cust_ananya',
      customerName: 'Ananya Krishnan',
      creatorId: 'cr_meera',
      creatorUid: 'creator_meera',
      creatorName: 'Meera Clayworks',
      title: 'Mini Obsidian Clay Gift Vessel',
      totalAmount: 299,
      paymentStatus: 'paid',
      orderStatus: 'in_progress',
      milestones: [
        MilestoneModel(
          id: 'om_1',
          title: 'Clay Shaping & Drying',
          description: 'Forming the mini vessel by hand',
          percentage: 50,
          dueDays: 3,
          status: 'completed',
        ),
        MilestoneModel(
          id: 'om_2',
          title: 'Glaze Finish & Dispatch',
          description: 'Protective packing and shipping',
          percentage: 50,
          dueDays: 6,
          status: 'in_progress',
        ),
      ],
    ),
  ];

  static List<NotificationModel> _seedNotifications(String uid) => [
        NotificationModel(
          id: 'notif_1',
          userId: uid,
          type: 'quotation',
          title: 'New Quotation Received',
          message: 'Kavya Natarajan sent a ₹199 quotation with 2 milestones.',
          linkTo: '/quotations',
          isRead: false,
          createdAt: '2027-01-01T14:22:00Z',
        ),
      ];
}
