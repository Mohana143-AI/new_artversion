class UserProfileModel {
  final String uid;
  final String name;
  final String email;
  final String phone;
  final String role; // customer | creator | admin
  final String avatarUrl;
  final String location;
  final bool isActive;
  final bool emailVerified;
  final String createdAt;

  UserProfileModel({
    required this.uid,
    required this.name,
    required this.email,
    this.phone = '',
    required this.role,
    this.avatarUrl = '',
    this.location = 'India',
    this.isActive = true,
    this.emailVerified = false,
    required this.createdAt,
  });

  factory UserProfileModel.fromMap(Map<String, dynamic> map) => UserProfileModel(
        uid: (map['uid'] ?? '').toString(),
        name: (map['name'] ?? 'ArtVerse User').toString(),
        email: (map['email'] ?? '').toString(),
        phone: (map['phone'] ?? '').toString(),
        role: (map['role'] ?? 'customer').toString(),
        avatarUrl: (map['avatarUrl'] ?? '').toString(),
        location: (map['location'] ?? 'India').toString(),
        isActive: map['isActive'] != false,
        emailVerified: map['emailVerified'] == true,
        createdAt: (map['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'name': name,
        'email': email,
        'phone': phone,
        'role': role,
        'avatarUrl': avatarUrl,
        'location': location,
        'isActive': isActive,
        'emailVerified': emailVerified,
        'createdAt': createdAt,
      };
}

class CreatorProfileModel {
  final String id;
  final String userId;
  final String displayName;
  final String headline;
  final String bio;
  final String specialty;
  final int minBudget;
  final int maxBudget;
  final int avgDeliveryDays;
  final String avatarUrl;
  final String coverUrl;
  final String location;
  final double ratingAvg;
  final int reviewCount;
  final int completedOrders;
  final bool isVerified;
  final bool isAvailable;

  CreatorProfileModel({
    required this.id,
    required this.userId,
    required this.displayName,
    this.headline = '',
    this.bio = '',
    required this.specialty,
    required this.minBudget,
    required this.maxBudget,
    this.avgDeliveryDays = 10,
    this.avatarUrl = '',
    this.coverUrl = '',
    this.location = 'India',
    this.ratingAvg = 5.0,
    this.reviewCount = 0,
    this.completedOrders = 0,
    this.isVerified = false,
    this.isAvailable = true,
  });

  factory CreatorProfileModel.fromMap(Map<String, dynamic> map) => CreatorProfileModel(
        id: (map['id'] ?? '').toString(),
        userId: (map['userId'] ?? '').toString(),
        displayName: (map['displayName'] ?? '').toString(),
        headline: (map['headline'] ?? '').toString(),
        bio: (map['bio'] ?? '').toString(),
        specialty: (map['specialty'] ?? '').toString(),
        minBudget: (map['minBudget'] as num?)?.toInt() ?? 3500,
        maxBudget: (map['maxBudget'] as num?)?.toInt() ?? 35000,
        avgDeliveryDays: (map['avgDeliveryDays'] as num?)?.toInt() ?? 10,
        avatarUrl: (map['avatarUrl'] ?? '').toString(),
        coverUrl: (map['coverUrl'] ?? '').toString(),
        location: (map['location'] ?? 'India').toString(),
        ratingAvg: (map['ratingAvg'] as num?)?.toDouble() ?? 5.0,
        reviewCount: (map['reviewCount'] as num?)?.toInt() ?? 0,
        completedOrders: (map['completedOrders'] as num?)?.toInt() ?? 0,
        isVerified: map['isVerified'] == true,
        isAvailable: map['isAvailable'] != false,
      );
}

class CategoryModel {
  final String id;
  final String name;
  final String slug;
  final String description;
  final int startingBudget;
  final String accentLabel;
  final bool isActive;

  CategoryModel({
    required this.id,
    required this.name,
    required this.slug,
    required this.description,
    required this.startingBudget,
    required this.accentLabel,
    this.isActive = true,
  });

  factory CategoryModel.fromMap(Map<String, dynamic> map) => CategoryModel(
        id: (map['id'] ?? '').toString(),
        name: (map['name'] ?? '').toString(),
        slug: (map['slug'] ?? '').toString(),
        description: (map['description'] ?? '').toString(),
        startingBudget: (map['startingBudget'] as num?)?.toInt() ?? 3500,
        accentLabel: (map['accentLabel'] ?? '').toString(),
        isActive: map['isActive'] != false,
      );
}

class ArtworkModel {
  final String id;
  final String creatorId;
  final String ownerUid;
  final String creatorName;
  final String title;
  final String description;
  final String categoryId;
  final String categoryName;
  final String style;
  final String medium;
  final String dimensions;
  final int price;
  final int deliveryDays;
  final String imageUrl;
  final bool isAvailable;

  ArtworkModel({
    required this.id,
    required this.creatorId,
    required this.ownerUid,
    required this.creatorName,
    required this.title,
    required this.description,
    required this.categoryId,
    required this.categoryName,
    required this.style,
    required this.medium,
    required this.dimensions,
    required this.price,
    required this.deliveryDays,
    required this.imageUrl,
    this.isAvailable = true,
  });

  factory ArtworkModel.fromMap(Map<String, dynamic> map) => ArtworkModel(
        id: (map['id'] ?? '').toString(),
        creatorId: (map['creatorId'] ?? '').toString(),
        ownerUid: (map['ownerUid'] ?? '').toString(),
        creatorName: (map['creatorName'] ?? '').toString(),
        title: (map['title'] ?? '').toString(),
        description: (map['description'] ?? '').toString(),
        categoryId: (map['categoryId'] ?? '').toString(),
        categoryName: (map['categoryName'] ?? '').toString(),
        style: (map['style'] ?? '').toString(),
        medium: (map['medium'] ?? '').toString(),
        dimensions: (map['dimensions'] ?? '').toString(),
        price: (map['price'] as num?)?.toInt() ?? 5000,
        deliveryDays: (map['deliveryDays'] as num?)?.toInt() ?? 7,
        imageUrl: (map['imageUrl'] ?? '').toString(),
        isAvailable: map['isAvailable'] != false,
      );
}

class CustomRequestModel {
  final String id;
  final String customerId;
  final String customerName;
  final String creatorId;
  final String creatorUid;
  final String creatorName;
  final String title;
  final String description;
  final String categoryId;
  final String categoryName;
  final String preferredStyle;
  final int budget;
  final String deadline;
  final List<String> referenceImages;
  final String status;
  final String createdAt;

  CustomRequestModel({
    required this.id,
    required this.customerId,
    required this.customerName,
    required this.creatorId,
    required this.creatorUid,
    required this.creatorName,
    required this.title,
    required this.description,
    required this.categoryId,
    required this.categoryName,
    required this.preferredStyle,
    required this.budget,
    required this.deadline,
    this.referenceImages = const [],
    required this.status,
    required this.createdAt,
  });

  factory CustomRequestModel.fromMap(Map<String, dynamic> map) => CustomRequestModel(
        id: (map['id'] ?? '').toString(),
        customerId: (map['customerId'] ?? '').toString(),
        customerName: (map['customerName'] ?? '').toString(),
        creatorId: (map['creatorId'] ?? '').toString(),
        creatorUid: (map['creatorUid'] ?? '').toString(),
        creatorName: (map['creatorName'] ?? '').toString(),
        title: (map['title'] ?? '').toString(),
        description: (map['description'] ?? '').toString(),
        categoryId: (map['categoryId'] ?? '').toString(),
        categoryName: (map['categoryName'] ?? '').toString(),
        preferredStyle: (map['preferredStyle'] ?? '').toString(),
        budget: (map['budget'] as num?)?.toInt() ?? 5000,
        deadline: (map['deadline'] ?? '').toString(),
        referenceImages: (map['referenceImages'] as List?)?.map((e) => e.toString()).toList() ?? [],
        status: (map['status'] ?? 'pending').toString(),
        createdAt: (map['createdAt'] ?? '').toString(),
      );
}

class MilestoneModel {
  final String id;
  final String title;
  final String description;
  final int percentage;
  final int dueDays;
  final String status;

  MilestoneModel({
    required this.id,
    required this.title,
    required this.description,
    required this.percentage,
    required this.dueDays,
    required this.status,
  });

  factory MilestoneModel.fromMap(Map<String, dynamic> map) => MilestoneModel(
        id: (map['id'] ?? '').toString(),
        title: (map['title'] ?? '').toString(),
        description: (map['description'] ?? '').toString(),
        percentage: (map['percentage'] as num?)?.toInt() ?? 30,
        dueDays: (map['dueDays'] as num?)?.toInt() ?? 3,
        status: (map['status'] ?? 'pending').toString(),
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'title': title,
        'description': description,
        'percentage': percentage,
        'dueDays': dueDays,
        'status': status,
      };
}

class QuotationModel {
  final String id;
  final String requestId;
  final String requestTitle;
  final String customerId;
  final String customerName;
  final String creatorId;
  final String creatorUid;
  final String creatorName;
  final int amount;
  final String description;
  final int estimatedDays;
  final List<MilestoneModel> milestones;
  final String? revisionNote;
  final int version;
  final String status;

  QuotationModel({
    required this.id,
    required this.requestId,
    required this.requestTitle,
    required this.customerId,
    required this.customerName,
    required this.creatorId,
    required this.creatorUid,
    required this.creatorName,
    required this.amount,
    required this.description,
    required this.estimatedDays,
    required this.milestones,
    this.revisionNote,
    this.version = 1,
    required this.status,
  });

  factory QuotationModel.fromMap(Map<String, dynamic> map) => QuotationModel(
        id: (map['id'] ?? '').toString(),
        requestId: (map['requestId'] ?? '').toString(),
        requestTitle: (map['requestTitle'] ?? '').toString(),
        customerId: (map['customerId'] ?? '').toString(),
        customerName: (map['customerName'] ?? '').toString(),
        creatorId: (map['creatorId'] ?? '').toString(),
        creatorUid: (map['creatorUid'] ?? '').toString(),
        creatorName: (map['creatorName'] ?? '').toString(),
        amount: (map['amount'] as num?)?.toInt() ?? 0,
        description: (map['description'] ?? '').toString(),
        estimatedDays: (map['estimatedDays'] as num?)?.toInt() ?? 7,
        milestones: (map['milestones'] as List?)
                ?.map((e) => MilestoneModel.fromMap(Map<String, dynamic>.from(e as Map)))
                .toList() ??
            [],
        revisionNote: map['revisionNote']?.toString(),
        version: (map['version'] as num?)?.toInt() ?? 1,
        status: (map['status'] ?? 'sent').toString(),
      );
}

class OrderUpdateModel {
  final String id;
  final String orderId;
  final String authorId;
  final String authorName;
  final String milestoneTitle;
  final String note;
  final String? imageUrl;
  final String createdAt;

  OrderUpdateModel({
    required this.id,
    required this.orderId,
    required this.authorId,
    required this.authorName,
    required this.milestoneTitle,
    required this.note,
    this.imageUrl,
    required this.createdAt,
  });

  factory OrderUpdateModel.fromMap(Map<String, dynamic> map) => OrderUpdateModel(
        id: (map['id'] ?? '').toString(),
        orderId: (map['orderId'] ?? '').toString(),
        authorId: (map['authorId'] ?? '').toString(),
        authorName: (map['authorName'] ?? '').toString(),
        milestoneTitle: (map['milestoneTitle'] ?? '').toString(),
        note: (map['note'] ?? '').toString(),
        imageUrl: map['imageUrl']?.toString(),
        createdAt: (map['createdAt'] ?? '').toString(),
      );
}

class OrderModel {
  final String id;
  final String requestId;
  final String quotationId;
  final String customerId;
  final String customerName;
  final String creatorId;
  final String creatorUid;
  final String creatorName;
  final String title;
  final int totalAmount;
  final String paymentStatus;
  final String orderStatus;
  final List<MilestoneModel> milestones;
  final List<OrderUpdateModel> updates;
  final String? deliveryNote;
  final String? customerConfirmedAt;

  OrderModel({
    required this.id,
    required this.requestId,
    required this.quotationId,
    required this.customerId,
    required this.customerName,
    required this.creatorId,
    required this.creatorUid,
    required this.creatorName,
    required this.title,
    required this.totalAmount,
    required this.paymentStatus,
    required this.orderStatus,
    required this.milestones,
    this.updates = const [],
    this.deliveryNote,
    this.customerConfirmedAt,
  });

  factory OrderModel.fromMap(Map<String, dynamic> map) => OrderModel(
        id: (map['id'] ?? '').toString(),
        requestId: (map['requestId'] ?? '').toString(),
        quotationId: (map['quotationId'] ?? '').toString(),
        customerId: (map['customerId'] ?? '').toString(),
        customerName: (map['customerName'] ?? '').toString(),
        creatorId: (map['creatorId'] ?? '').toString(),
        creatorUid: (map['creatorUid'] ?? '').toString(),
        creatorName: (map['creatorName'] ?? '').toString(),
        title: (map['title'] ?? '').toString(),
        totalAmount: (map['totalAmount'] as num?)?.toInt() ?? 0,
        paymentStatus: (map['paymentStatus'] ?? 'paid').toString(),
        orderStatus: (map['orderStatus'] ?? 'in_progress').toString(),
        milestones: (map['milestones'] as List?)
                ?.map((e) => MilestoneModel.fromMap(Map<String, dynamic>.from(e as Map)))
                .toList() ??
            [],
        deliveryNote: map['deliveryNote']?.toString(),
        customerConfirmedAt: map['customerConfirmedAt']?.toString(),
      );
}

class NotificationModel {
  final String id;
  final String userId;
  final String type;
  final String title;
  final String message;
  final String linkTo;
  final bool isRead;
  final String createdAt;

  NotificationModel({
    required this.id,
    required this.userId,
    required this.type,
    required this.title,
    required this.message,
    required this.linkTo,
    required this.isRead,
    required this.createdAt,
  });

  factory NotificationModel.fromMap(Map<String, dynamic> map) => NotificationModel(
        id: (map['id'] ?? '').toString(),
        userId: (map['userId'] ?? '').toString(),
        type: (map['type'] ?? 'system').toString(),
        title: (map['title'] ?? '').toString(),
        message: (map['message'] ?? '').toString(),
        linkTo: (map['linkTo'] ?? '').toString(),
        isRead: map['isRead'] == true,
        createdAt: (map['createdAt'] ?? '').toString(),
      );
}

class ReviewModel {
  final String id;
  final String orderId;
  final String customerId;
  final String customerName;
  final String creatorId;
  final String creatorName;
  final int rating;
  final String comment;
  final bool isModerated;
  final String createdAt;

  ReviewModel({
    required this.id,
    required this.orderId,
    required this.customerId,
    required this.customerName,
    required this.creatorId,
    required this.creatorName,
    required this.rating,
    required this.comment,
    this.isModerated = false,
    required this.createdAt,
  });

  factory ReviewModel.fromMap(Map<String, dynamic> map) => ReviewModel(
        id: (map['id'] ?? '').toString(),
        orderId: (map['orderId'] ?? '').toString(),
        customerId: (map['customerId'] ?? '').toString(),
        customerName: (map['customerName'] ?? '').toString(),
        creatorId: (map['creatorId'] ?? '').toString(),
        creatorName: (map['creatorName'] ?? '').toString(),
        rating: (map['rating'] as num?)?.toInt() ?? 5,
        comment: (map['comment'] ?? '').toString(),
        isModerated: map['isModerated'] == true,
        createdAt: (map['createdAt'] ?? '').toString(),
      );
}
