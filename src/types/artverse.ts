export type UserRole = 'customer' | 'creator' | 'admin';

export type RequestStatus =
  | 'pending'
  | 'viewed'
  | 'quoted'
  | 'revision_requested'
  | 'accepted'
  | 'rejected'
  | 'payment_pending'
  | 'payment_completed'
  | 'in_progress'
  | 'completed'
  | 'delivered'
  | 'cancelled';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  location?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  displayName: string;
  headline: string;
  bio: string;
  specialty: string;
  categories: string[];
  styles: string[];
  minBudget: number;
  maxBudget: number;
  avgDeliveryDays: number;
  avatarUrl: string;
  coverUrl: string;
  location: string;
  ratingAvg: number;
  reviewCount: number;
  completedOrders: number;
  isVerified: boolean;
  isAvailable: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  artworkCount: number;
  startingBudget: number;
  accentLabel: string;
  isActive: boolean;
}

export interface Artwork {
  id: string;
  creatorId: string;
  ownerUid?: string;
  creatorName: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  style: string;
  medium: string;
  dimensions: string;
  price: number;
  deliveryDays: number;
  imageUrl: string;
  tags: string[];
  likesCount: number;
  isFeatured: boolean;
  isAvailable: boolean;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  itemType: 'artwork' | 'creator';
  itemId: string;
  createdAt: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  description: string;
  percentage: number;
  dueDays: number;
  status: 'pending' | 'in_progress' | 'completed';
  completedAt?: string;
}

export interface CustomRequest {
  id: string;
  customerId: string;
  customerName: string;
  creatorId: string;
  creatorUid?: string;
  creatorName: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  preferredStyle: string;
  budget: number;
  deadline: string;
  referenceImages: string[];
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Quotation {
  id: string;
  requestId: string;
  requestTitle: string;
  customerId: string;
  customerName: string;
  creatorId: string;
  creatorUid?: string;
  creatorName: string;
  amount: number;
  currency: 'INR';
  description: string;
  estimatedDays: number;
  milestones: MilestoneItem[];
  revisionNote?: string;
  version: number;
  status: 'sent' | 'revision_requested' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface OrderUpdate {
  id: string;
  orderId: string;
  authorId: string;
  authorName: string;
  milestoneTitle: string;
  note: string;
  imageUrl?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  requestId: string;
  quotationId: string;
  customerId: string;
  customerName: string;
  creatorId: string;
  creatorUid?: string;
  creatorName: string;
  title: string;
  totalAmount: number;
  currency: 'INR';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'payment_pending' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';
  milestones: MilestoneItem[];
  updates: OrderUpdate[];
  deliveryNote?: string;
  deliveryFileUrl?: string;
  customerConfirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  quotationId: string;
  customerId: string;
  creatorId: string;
  creatorUid?: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  signatureVerified: boolean;
  amount: number;
  currency: 'INR';
  status: 'created' | 'paid' | 'failed';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'request' | 'quotation' | 'payment' | 'order' | 'milestone' | 'delivery' | 'review' | 'system';
  title: string;
  message: string;
  linkTo: string;
  isRead: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  creatorId: string;
  creatorName: string;
  rating: number;
  comment: string;
  isModerated: boolean;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'creator' | 'artwork' | 'review' | 'complaint';
  targetId: string;
  targetLabel: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  adminNote?: string;
  createdAt: string;
}

export interface SmartMatchInput {
  categoryId: string;
  budget: number;
  preferredStyle: string;
  deadlineDays: number;
  requirements: string;
}

export interface SmartMatchResult {
  creator: CreatorProfile;
  matchPercentage: number;
  reasons: string[];
}
