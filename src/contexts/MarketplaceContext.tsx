import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  enableNetwork,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isOfflineOrTransientError,
  OperationType,
} from '../firebase';
import {
  INITIAL_ARTWORKS,
  INITIAL_CATEGORIES,
  INITIAL_CREATORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_QUOTATIONS,
  INITIAL_REPORTS,
  INITIAL_REQUESTS,
  INITIAL_REVIEWS,
  INITIAL_USERS,
} from '../data/catalog';
import type {
  Artwork,
  Category,
  CreatorProfile,
  CustomRequest,
  MilestoneItem,
  NotificationItem,
  Order,
  PaymentRecord,
  Quotation,
  ReportItem,
  Review,
  UserProfile,
  UserRole,
  WishlistItem,
} from '../types/artverse';

const ADMIN_EMAIL = 'mohanaj2006@gmail.com';

const clampStr = (val: string | undefined, max: number) => (val || '').trim().slice(0, max);

interface MarketplaceContextValue {
  authReady: boolean;
  isFirebaseAuthenticated: boolean;
  emailVerificationPending: boolean;
  currentUser: UserProfile | null;
  users: UserProfile[];
  creators: CreatorProfile[];
  categories: Category[];
  artworks: Artwork[];
  wishlists: WishlistItem[];
  requests: CustomRequest[];
  quotations: Quotation[];
  orders: Order[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  reviews: Review[];
  reports: ReportItem[];
  unreadCount: number;

  // Firebase Auth & Role Actions
  signInWithGoogle: (preferredRole?: UserRole) => Promise<UserProfile>;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  signUpWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'creator';
    specialty?: string;
    bio?: string;
    location?: string;
  }) => Promise<UserProfile>;
  sendPasswordReset: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  hasPasswordProvider: boolean;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthVerification: () => Promise<boolean>;
  loginWithRole: (role: UserRole, email?: string) => void;
  signupUser: (payload: {
    name: string;
    email: string;
    role: UserRole;
    specialty?: string;
    bio?: string;
    location?: string;
  }) => void;
  logout: () => Promise<void>;
  updateCurrentUser: (patch: Partial<UserProfile>) => Promise<void>;
  updateCreatorProfile: (creatorId: string, patch: Partial<CreatorProfile>) => Promise<void>;

  // Marketplace & Portfolio
  toggleWishlist: (itemType: 'artwork' | 'creator', itemId: string) => Promise<boolean>;
  isWishlisted: (itemType: 'artwork' | 'creator', itemId: string) => boolean;
  addArtwork: (artwork: Omit<Artwork, 'id' | 'likesCount' | 'createdAt'>) => Promise<void>;
  toggleArtworkAvailability: (artworkId: string) => Promise<void>;
  deleteArtwork: (artworkId: string) => Promise<void>;

  // Requests & Quotations
  createCustomRequest: (
    payload: Omit<CustomRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<CustomRequest>;
  markRequestViewed: (requestId: string) => Promise<void>;
  sendQuotation: (payload: {
    requestId: string;
    amount: number;
    description: string;
    estimatedDays: number;
    milestones: Omit<MilestoneItem, 'id' | 'status'>[];
  }) => Promise<Quotation | null>;
  respondToQuotation: (
    quotationId: string,
    action: 'accept' | 'reject' | 'revision',
    revisionNote?: string
  ) => Promise<void>;

  // Payments & Orders
  finalizeVerifiedOrderPayment: (payload: {
    quotationId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }) => Promise<Order | null>;
  updateOrderMilestone: (
    orderId: string,
    milestoneId: string,
    status: 'pending' | 'in_progress' | 'completed',
    progressNote: string,
    imageUrl?: string
  ) => Promise<void>;
  submitOrderDelivery: (orderId: string, deliveryNote: string, deliveryFileUrl?: string) => Promise<void>;
  confirmOrderDelivery: (orderId: string) => Promise<void>;
  subscribeOrderUpdates: (orderId: string) => () => void;
  submitReview: (payload: {
    orderId: string;
    creatorId: string;
    rating: number;
    comment: string;
  }) => Promise<void>;

  // Notifications
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  // Admin & Reports
  toggleCreatorVerification: (creatorId: string) => Promise<void>;
  toggleUserActive: (userId: string) => Promise<void>;
  addCategory: (payload: {
    name: string;
    description: string;
    startingBudget: number;
    accentLabel: string;
  }) => Promise<void>;
  toggleCategoryActive: (categoryId: string) => Promise<void>;
  submitReport: (payload: {
    targetType: ReportItem['targetType'];
    targetId: string;
    targetLabel: string;
    reason: string;
    details: string;
  }) => Promise<void>;
  updateReportStatus: (
    reportId: string,
    status: ReportItem['status'],
    adminNote?: string
  ) => Promise<void>;
  moderateReview: (reviewId: string) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const manualAuthInProgressRef = useRef(false);
  const inFlightProfileSyncRef = useRef<Map<string, Promise<UserProfile>>>(new Map());

  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [creators, setCreators] = useState<CreatorProfile[]>(INITIAL_CREATORS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [artworks, setArtworks] = useState<Artwork[]>(INITIAL_ARTWORKS);
  const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
  const [requests, setRequests] = useState<CustomRequest[]>(INITIAL_REQUESTS);
  const [quotations, setQuotations] = useState<Quotation[]>(INITIAL_QUOTATIONS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);

  const isFirebaseAuthenticated = Boolean(firebaseUser && currentUser?.uid === firebaseUser.uid);
  const emailVerificationPending = Boolean(firebaseUser && !firebaseUser.emailVerified);

  // One-time public catalog fetch (categories, creatorProfiles, artworks, reviews)
  // Avoids opening unauthenticated WebChannel onSnapshot streams on boot
  const loadPublicCatalog = useCallback(async () => {
    try {
      const [catSnap, creatorSnap, artSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), limit(50))),
        getDocs(query(collection(db, 'creatorProfiles'), limit(50))),
        getDocs(query(collection(db, 'artworks'), limit(50))),
        getDocs(query(collection(db, 'reviews'), limit(50))),
      ]);
      if (!catSnap.empty) setCategories(catSnap.docs.map((d) => d.data() as Category));
      if (!creatorSnap.empty) setCreators(creatorSnap.docs.map((d) => d.data() as CreatorProfile));
      if (!artSnap.empty) setArtworks(artSnap.docs.map((d) => d.data() as Artwork));
      if (!revSnap.empty) setReviews(revSnap.docs.map((d) => d.data() as Review));
    } catch {
      // Keep initial catalog state if offline or empty
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  // Idempotent one-time catalog seed when an admin signs in on an empty database
  const seedCatalogOnceIfNeeded = useCallback(async (user: FirebaseUser, role: UserRole) => {
    if (role !== 'admin' || !user.emailVerified) return;
    try {
      const sentinelRef = doc(db, 'meta', 'catalog_seeded');
      const sentinel = await getDoc(sentinelRef);
      if (sentinel.exists()) return;

      const batch = writeBatch(db);
      INITIAL_CATEGORIES.slice(0, 6).forEach((cat) => {
        batch.set(doc(db, 'categories', cat.id), cat);
      });
      INITIAL_CREATORS.slice(0, 4).forEach((cr) => {
        batch.set(doc(db, 'creatorProfiles', cr.id), cr);
      });
      INITIAL_ARTWORKS.slice(0, 6).forEach((art) => {
        batch.set(doc(db, 'artworks', art.id), { ...art, ownerUid: user.uid });
      });
      batch.set(sentinelRef, {
        seededAt: new Date().toISOString(),
        seededBy: user.uid,
      });
      await batch.commit();
      await loadPublicCatalog();
    } catch {
      // Non-blocking seed guard
    }
  }, [loadPublicCatalog]);

  const ensureFirestoreUserProfile = useCallback(
    async (
      fbUser: FirebaseUser,
      preferredRole: UserRole = 'customer',
      extraCreator?: { specialty?: string; bio?: string; location?: string; name?: string }
    ): Promise<UserProfile> => {
      const existingInFlight = inFlightProfileSyncRef.current.get(fbUser.uid);
      if (existingInFlight) {
        return existingInFlight;
      }

      const task = (async (): Promise<UserProfile> => {
        const userPath = `users/${fbUser.uid}`;
        const isAdminEmail =
          fbUser.email?.toLowerCase() === ADMIN_EMAIL && Boolean(fbUser.emailVerified);
        const assignedRole: UserRole = isAdminEmail
          ? 'admin'
          : preferredRole === 'creator'
            ? 'creator'
            : 'customer';

        const rawName = clampStr(
          extraCreator?.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'ArtVerse Member',
          100
        );
        const safeName = rawName.length >= 2 ? rawName : 'ArtVerse Member';
        const now = new Date().toISOString();
        const fallbackProfile: UserProfile = {
          uid: fbUser.uid,
          name: safeName,
          email: clampStr(fbUser.email || '', 160),
          role: assignedRole,
          avatarUrl: clampStr(fbUser.photoURL || '', 500),
          location: clampStr(extraCreator?.location || 'India', 100),
          isActive: true,
          emailVerified: Boolean(fbUser.emailVerified),
          createdAt: now,
        };

        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            const profile = snap.data() as UserProfile;
            if (fbUser.emailVerified && !profile.emailVerified) {
              profile.emailVerified = true;
            }
            await seedCatalogOnceIfNeeded(fbUser, profile.role);
            return profile;
          }
        } catch (error) {
          if (isOfflineOrTransientError(error)) {
            try {
              await enableNetwork(db);
              await new Promise((resolve) => setTimeout(resolve, 800));
              const retrySnap = await getDoc(doc(db, 'users', fbUser.uid));
              if (retrySnap.exists()) {
                const profile = retrySnap.data() as UserProfile;
                if (fbUser.emailVerified && !profile.emailVerified) {
                  profile.emailVerified = true;
                }
                await seedCatalogOnceIfNeeded(fbUser, profile.role);
                return profile;
              }
            } catch (retryError) {
              if (isOfflineOrTransientError(retryError)) {
                return fallbackProfile;
              }
              handleFirestoreError(retryError, OperationType.GET, userPath);
            }
          } else {
            handleFirestoreError(error, OperationType.GET, userPath);
          }
        }

        const rawSpecialty = clampStr(extraCreator?.specialty || 'Custom Art & Design', 120);
        const safeSpecialty = rawSpecialty.length >= 2 ? rawSpecialty : 'Custom Art & Design';
        const newProfile: UserProfile = fallbackProfile;

        const creatorId = `cr_${fbUser.uid}`;
        const creatorDoc: CreatorProfile | null =
          assignedRole === 'creator'
            ? {
                id: creatorId,
                userId: fbUser.uid,
                displayName: newProfile.name,
                headline: clampStr(extraCreator?.specialty || 'Independent Visual Creator', 160),
                bio: clampStr(extraCreator?.bio || 'Accepting bespoke custom commissions on ArtVerse.', 1500),
                specialty: safeSpecialty,
                categories: ['cat_digital'],
                styles: ['Minimalist', 'Editorial'],
                minBudget: 50,
                maxBudget: 10000,
                avgDeliveryDays: 10,
                avatarUrl: newProfile.avatarUrl || '/src/assets/images/creator_studio_portrait_1796489125978.jpg',
                coverUrl: '/src/assets/images/hero_artverse_atelier_1796489124085.jpg',
                location: newProfile.location || 'India',
                ratingAvg: 5.0,
                reviewCount: 0,
                completedOrders: 0,
                isVerified: false,
                isAvailable: true,
                createdAt: now,
              }
            : null;

        if (creatorDoc) {
          setCreators((prev) =>
            prev.some((c) => c.id === creatorDoc.id || c.userId === fbUser.uid)
              ? prev
              : [creatorDoc, ...prev]
          );
        }

        if (fbUser.emailVerified) {
          try {
            await setDoc(doc(db, 'users', fbUser.uid), newProfile);
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, userPath);
          }

          if (creatorDoc) {
            const creatorPath = `creatorProfiles/${creatorId}`;
            try {
              const existingCreator = await getDoc(doc(db, 'creatorProfiles', creatorId));
              if (!existingCreator.exists()) {
                await setDoc(doc(db, 'creatorProfiles', creatorId), creatorDoc);
              }
            } catch (error) {
              handleFirestoreError(error, OperationType.WRITE, creatorPath);
            }
          }

          await seedCatalogOnceIfNeeded(fbUser, assignedRole);
        }

        return newProfile;
      })();

      inFlightProfileSyncRef.current.set(fbUser.uid, task);
      try {
        return await task;
      } finally {
        inFlightProfileSyncRef.current.delete(fbUser.uid);
      }
    },
    [seedCatalogOnceIfNeeded]
  );

  // Listen to Firebase Auth State
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (fbUser && !manualAuthInProgressRef.current) {
        void ensureFirestoreUserProfile(fbUser)
          .then((profile) => {
            setCurrentUser(profile);
          })
          .catch(() => {
            // Errors are logged inside handleFirestoreError; avoid unhandled rejection
          });
      }
    });
    return unsub;
  }, [ensureFirestoreUserProfile]);

  // Real-time Auth-Gated Firestore Listeners (strictly gated on authReady + firebaseUser)
  useEffect(() => {
    if (!authReady || !firebaseUser || !currentUser || currentUser.uid !== firebaseUser.uid) {
      return;
    }

    const uid = firebaseUser.uid;
    const isAdmin = currentUser.role === 'admin';
    const unsubscribers: (() => void)[] = [];

    // Wishlists
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'wishlists'), where('userId', '==', uid), limit(50)),
        (snap) => setWishlists(snap.docs.map((d) => d.data() as WishlistItem)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'wishlists')
      )
    );

    // Notifications
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'notifications'), where('userId', '==', uid), limit(50)),
        (snap) => {
          const items = snap.docs.map((d) => d.data() as NotificationItem);
          setNotifications(items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
      )
    );

    // Scoped Requests, Quotations, Orders
    const reqQuery = isAdmin
      ? query(collection(db, 'customRequests'), limit(50))
      : currentUser.role === 'creator'
        ? query(collection(db, 'customRequests'), where('creatorUid', '==', uid), limit(50))
        : query(collection(db, 'customRequests'), where('customerId', '==', uid), limit(50));

    unsubscribers.push(
      onSnapshot(
        reqQuery,
        (snap) => {
          setRequests(snap.docs.map((d) => d.data() as CustomRequest));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'customRequests')
      )
    );

    const qtQuery = isAdmin
      ? query(collection(db, 'quotations'), limit(50))
      : currentUser.role === 'creator'
        ? query(collection(db, 'quotations'), where('creatorUid', '==', uid), limit(50))
        : query(collection(db, 'quotations'), where('customerId', '==', uid), limit(50));

    unsubscribers.push(
      onSnapshot(
        qtQuery,
        (snap) => {
          setQuotations(snap.docs.map((d) => d.data() as Quotation));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'quotations')
      )
    );

    const ordQuery = isAdmin
      ? query(collection(db, 'orders'), limit(50))
      : currentUser.role === 'creator'
        ? query(collection(db, 'orders'), where('creatorUid', '==', uid), limit(50))
        : query(collection(db, 'orders'), where('customerId', '==', uid), limit(50));

    unsubscribers.push(
      onSnapshot(
        ordQuery,
        (snap) => {
          setOrders((prev) =>
            snap.docs.map((d) => {
              const data = d.data() as Order;
              const existing = prev.find((o) => o.id === data.id);
              return {
                ...data,
                updates: existing?.updates || data.updates || [],
              };
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
      )
    );

    if (isAdmin) {
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'users'), limit(50)),
          (snap) => setUsers(snap.docs.map((d) => d.data() as UserProfile)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'reports'), limit(50)),
          (snap) => setReports(snap.docs.map((d) => d.data() as ReportItem)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
        )
      );
      unsubscribers.push(
        onSnapshot(
          query(collection(db, 'payments'), limit(50)),
          (snap) => setPayments(snap.docs.map((d) => d.data() as PaymentRecord)),
          (err) => handleFirestoreError(err, OperationType.LIST, 'payments')
        )
      );
    }

    return () => {
      unsubscribers.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser, currentUser?.uid, currentUser?.role]);

  const pushNotification = useCallback(
    async (payload: Omit<NotificationItem, 'id' | 'isRead' | 'createdAt'>) => {
      const next: NotificationItem = {
        ...payload,
        title: clampStr(payload.title, 120),
        message: clampStr(payload.message, 500),
        linkTo: clampStr(payload.linkTo, 200),
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [next, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'notifications', next.id), next);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `notifications/${next.id}`);
        }
      }
    },
    [firebaseUser]
  );

  // Firebase Google Sign-In
  const signInWithGoogle = useCallback(
    async (preferredRole: UserRole = 'customer') => {
      manualAuthInProgressRef.current = true;
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const profile = await ensureFirestoreUserProfile(cred.user, preferredRole);
        setCurrentUser(profile);
        return profile;
      } finally {
        manualAuthInProgressRef.current = false;
      }
    },
    [ensureFirestoreUserProfile]
  );

  // Firebase Email Sign-In
  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      manualAuthInProgressRef.current = true;
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const profile = await ensureFirestoreUserProfile(cred.user);
        setCurrentUser(profile);
        return profile;
      } finally {
        manualAuthInProgressRef.current = false;
      }
    },
    [ensureFirestoreUserProfile]
  );

  // Firebase Email Sign-Up
  const signUpWithEmail = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: 'customer' | 'creator';
      specialty?: string;
      bio?: string;
      location?: string;
    }) => {
      manualAuthInProgressRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
        await updateProfile(cred.user, { displayName: payload.name.trim() });
        await sendEmailVerification(cred.user);
        const profile = await ensureFirestoreUserProfile(cred.user, payload.role, {
          name: payload.name,
          specialty: payload.specialty,
          bio: payload.bio,
          location: payload.location,
        });
        setCurrentUser(profile);
        return profile;
      } finally {
        manualAuthInProgressRef.current = false;
      }
    },
    [ensureFirestoreUserProfile]
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const hasPasswordProvider = Boolean(
    auth.currentUser?.providerData.some((p) => p.providerId === 'password')
  );

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error('Please sign in again before changing your password.');
    }
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshAuthVerification = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setFirebaseUser(refreshed);
    if (refreshed.emailVerified) {
      const profile = await ensureFirestoreUserProfile(
        refreshed,
        currentUser?.role || 'customer'
      );
      setCurrentUser({ ...profile, emailVerified: true });
      return true;
    }
    return false;
  }, [ensureFirestoreUserProfile, currentUser?.role]);

  // Offline / Preview role switcher (used only when no Firebase session is active)
  const loginWithRole = useCallback(
    (role: UserRole, email?: string) => {
      const matched =
        users.find((u) => (email ? u.email.toLowerCase() === email.toLowerCase() : u.role === role)) ??
        users.find((u) => u.role === role) ??
        users[0];
      setCurrentUser(matched);
    },
    [users]
  );

  const signupUser = useCallback(
    (payload: {
      name: string;
      email: string;
      role: UserRole;
      specialty?: string;
      bio?: string;
      location?: string;
    }) => {
      const uid = `user_${Date.now()}`;
      const newUser: UserProfile = {
        uid,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        location: payload.location || 'India',
        isActive: true,
        emailVerified: false,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [newUser, ...prev]);
      setCurrentUser(newUser);
    },
    []
  );

  const logout = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setCurrentUser(null);
    setWishlists([]);
    setRequests(INITIAL_REQUESTS);
    setQuotations(INITIAL_QUOTATIONS);
    setOrders(INITIAL_ORDERS);
    setPayments(INITIAL_PAYMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
  }, []);

  const updateCurrentUser = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!currentUser) return;
      const updated: UserProfile = {
        ...currentUser,
        ...patch,
        name: clampStr(patch.name ?? currentUser.name, 100),
        phone: clampStr(patch.phone ?? currentUser.phone, 30),
        location: clampStr(patch.location ?? currentUser.location, 100),
      };
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));

      if (firebaseUser?.emailVerified && firebaseUser.uid === currentUser.uid) {
        const path = `users/${currentUser.uid}`;
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            name: updated.name,
            phone: updated.phone || '',
            location: updated.location || '',
            updatedAt: new Date().toISOString(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [currentUser, firebaseUser]
  );

  const updateCreatorProfile = useCallback(
    async (creatorId: string, patch: Partial<CreatorProfile>) => {
      setCreators((prev) => prev.map((c) => (c.id === creatorId ? { ...c, ...patch } : c)));
      if (firebaseUser?.emailVerified) {
        const path = `creatorProfiles/${creatorId}`;
        try {
          const allowedPatch: Record<string, unknown> = {};
          if (patch.displayName !== undefined) allowedPatch.displayName = clampStr(patch.displayName, 100);
          if (patch.bio !== undefined) allowedPatch.bio = clampStr(patch.bio, 1500);
          if (patch.location !== undefined) allowedPatch.location = clampStr(patch.location, 100);
          if (patch.minBudget !== undefined) allowedPatch.minBudget = patch.minBudget;
          if (patch.maxBudget !== undefined) allowedPatch.maxBudget = patch.maxBudget;
          if (patch.isAvailable !== undefined) allowedPatch.isAvailable = patch.isAvailable;
          await updateDoc(doc(db, 'creatorProfiles', creatorId), allowedPatch);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [firebaseUser]
  );

  const isWishlisted = useCallback(
    (itemType: 'artwork' | 'creator', itemId: string) => {
      if (!currentUser) return false;
      return wishlists.some(
        (w) => w.userId === currentUser.uid && w.itemType === itemType && w.itemId === itemId
      );
    },
    [currentUser, wishlists]
  );

  const toggleWishlist = useCallback(
    async (itemType: 'artwork' | 'creator', itemId: string) => {
      if (!currentUser) return false;
      const existing = wishlists.find(
        (w) => w.userId === currentUser.uid && w.itemType === itemType && w.itemId === itemId
      );
      const docId = existing?.id || `${currentUser.uid}_${itemId}`;

      if (existing) {
        setWishlists((prev) => prev.filter((w) => w.id !== existing.id));
        if (firebaseUser?.emailVerified) {
          try {
            await deleteDoc(doc(db, 'wishlists', docId));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `wishlists/${docId}`);
          }
        }
        return false;
      }

      const next: WishlistItem = {
        id: docId,
        userId: currentUser.uid,
        itemType,
        itemId,
        createdAt: new Date().toISOString(),
      };
      setWishlists((prev) => [next, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'wishlists', docId), next);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `wishlists/${docId}`);
        }
      }
      return true;
    },
    [currentUser, wishlists, firebaseUser]
  );

  const addArtwork = useCallback(
    async (artwork: Omit<Artwork, 'id' | 'likesCount' | 'createdAt'>) => {
      const id = `art_${Date.now()}`;
      const next: Artwork = {
        ...artwork,
        id,
        ownerUid: currentUser?.uid || artwork.ownerUid || 'creator_kavya',
        title: clampStr(artwork.title, 120),
        description: clampStr(artwork.description, 2000),
        imageUrl: clampStr(artwork.imageUrl, 500),
        likesCount: 0,
        createdAt: new Date().toISOString(),
      };
      setArtworks((prev) => [next, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'artworks', id), next);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `artworks/${id}`);
        }
      }
    },
    [currentUser, firebaseUser]
  );

  const toggleArtworkAvailability = useCallback(
    async (artworkId: string) => {
      const target = artworks.find((a) => a.id === artworkId);
      if (!target) return;
      const nextVal = !target.isAvailable;
      setArtworks((prev) =>
        prev.map((a) => (a.id === artworkId ? { ...a, isAvailable: nextVal } : a))
      );
      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'artworks', artworkId), { isAvailable: nextVal });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `artworks/${artworkId}`);
        }
      }
    },
    [artworks, firebaseUser]
  );

  const deleteArtwork = useCallback(
    async (artworkId: string) => {
      setArtworks((prev) => prev.filter((a) => a.id !== artworkId));
      if (firebaseUser?.emailVerified) {
        try {
          await deleteDoc(doc(db, 'artworks', artworkId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `artworks/${artworkId}`);
        }
      }
    },
    [firebaseUser]
  );

  const createCustomRequest = useCallback(
    async (payload: Omit<CustomRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const creator = creators.find((c) => c.id === payload.creatorId);
      const id = `req_${Date.now()}`;
      const created: CustomRequest = {
        ...payload,
        id,
        creatorUid: creator?.userId || payload.creatorUid || 'creator_kavya',
        title: clampStr(payload.title, 140),
        description: clampStr(payload.description, 3000),
        referenceImages: (payload.referenceImages || []).slice(0, 4).map((u) => clampStr(u, 500)),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      setRequests((prev) => [created, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'customRequests', id), created);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `customRequests/${id}`);
        }
      }

      if (creator) {
        await pushNotification({
          userId: creator.userId,
          type: 'request',
          title: 'New Custom Project Request',
          message: `${payload.customerName} requested "${created.title}" (₹${payload.budget.toLocaleString('en-IN')}).`,
          linkTo: '/quotations',
        });
      }
      return created;
    },
    [creators, firebaseUser, pushNotification]
  );

  const markRequestViewed = useCallback(
    async (requestId: string) => {
      const req = requests.find((r) => r.id === requestId);
      if (!req || req.status !== 'pending') return;
      const now = new Date().toISOString();
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: 'viewed', updatedAt: now } : r))
      );
      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'customRequests', requestId), { status: 'viewed', updatedAt: now });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `customRequests/${requestId}`);
        }
      }
    },
    [requests, firebaseUser]
  );

  const sendQuotation = useCallback(
    async (payload: {
      requestId: string;
      amount: number;
      description: string;
      estimatedDays: number;
      milestones: Omit<MilestoneItem, 'id' | 'status'>[];
    }) => {
      const req = requests.find((r) => r.id === payload.requestId);
      if (!req) return null;

      const existingQuotes = quotations.filter((q) => q.requestId === req.id);
      const nextVersion = existingQuotes.length + 1;
      const now = new Date().toISOString();
      const id = `qt_${Date.now()}`;

      const quote: Quotation = {
        id,
        requestId: req.id,
        requestTitle: clampStr(req.title, 140),
        customerId: req.customerId,
        customerName: clampStr(req.customerName, 100),
        creatorId: req.creatorId,
        creatorUid: req.creatorUid || currentUser?.uid || 'creator_kavya',
        creatorName: clampStr(req.creatorName, 100),
        amount: payload.amount,
        currency: 'INR',
        description: clampStr(payload.description, 2000),
        estimatedDays: payload.estimatedDays,
        milestones: payload.milestones.slice(0, 10).map((m, idx) => ({
          ...m,
          id: `ms_${Date.now()}_${idx}`,
          status: 'pending',
        })),
        version: nextVersion,
        status: 'sent',
        createdAt: now,
        updatedAt: now,
      };

      setQuotations((prev) => [quote, ...prev]);
      setRequests((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, status: 'quoted', updatedAt: now } : r))
      );

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'quotations', id), quote);
          await updateDoc(doc(db, 'customRequests', req.id), { status: 'quoted', updatedAt: now });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `quotations/${id}`);
        }
      }

      await pushNotification({
        userId: req.customerId,
        type: 'quotation',
        title: `Quotation v${nextVersion} Received`,
        message: `${req.creatorName} quoted ₹${payload.amount.toLocaleString('en-IN')} for "${req.title}".`,
        linkTo: '/quotations',
      });

      return quote;
    },
    [requests, quotations, currentUser, firebaseUser, pushNotification]
  );

  const respondToQuotation = useCallback(
    async (quotationId: string, action: 'accept' | 'reject' | 'revision', revisionNote?: string) => {
      const now = new Date().toISOString();
      const targetQuote = quotations.find((q) => q.id === quotationId);
      if (!targetQuote) return;

      const nextQuoteStatus =
        action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'revision_requested';
      const nextRequestStatus =
        action === 'accept'
          ? 'payment_pending'
          : action === 'reject'
            ? 'rejected'
            : 'revision_requested';

      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quotationId
            ? {
                ...q,
                status: nextQuoteStatus,
                revisionNote: revisionNote ? clampStr(revisionNote, 1000) : q.revisionNote,
                updatedAt: now,
              }
            : q
        )
      );

      setRequests((prev) =>
        prev.map((r) =>
          r.id === targetQuote.requestId ? { ...r, status: nextRequestStatus, updatedAt: now } : r
        )
      );

      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'quotations', quotationId), {
            status: nextQuoteStatus,
            revisionNote: revisionNote ? clampStr(revisionNote, 1000) : targetQuote.revisionNote || '',
            updatedAt: now,
          });
          await updateDoc(doc(db, 'customRequests', targetQuote.requestId), {
            status: nextRequestStatus,
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `quotations/${quotationId}`);
        }
      }

      const creator = creators.find((c) => c.id === targetQuote.creatorId);
      if (creator) {
        await pushNotification({
          userId: creator.userId,
          type: 'quotation',
          title:
            action === 'accept'
              ? 'Quotation Accepted — Payment Pending'
              : action === 'reject'
                ? 'Quotation Declined'
                : 'Revision Requested on Quotation',
          message:
            action === 'revision' && revisionNote
              ? `${targetQuote.customerName}: "${revisionNote}"`
              : `${targetQuote.customerName} ${action}ed your quotation for "${targetQuote.requestTitle}".`,
          linkTo: '/quotations',
        });
      }
    },
    [quotations, creators, firebaseUser, pushNotification]
  );

  const finalizeVerifiedOrderPayment = useCallback(
    async (payload: { quotationId: string; razorpayOrderId: string; razorpayPaymentId: string }) => {
      const quote = quotations.find((q) => q.id === payload.quotationId);
      if (!quote) return null;

      const existingOrder = orders.find((o) => o.quotationId === quote.id);
      if (existingOrder) return existingOrder;

      const now = new Date().toISOString();
      const orderId = `ord_${Date.now()}`;
      const paymentId = `pay_${Date.now()}`;

      const newOrder: Order = {
        id: orderId,
        requestId: quote.requestId,
        quotationId: quote.id,
        customerId: quote.customerId,
        customerName: quote.customerName,
        creatorId: quote.creatorId,
        creatorUid: quote.creatorUid || 'creator_kavya',
        creatorName: quote.creatorName,
        title: clampStr(quote.requestTitle, 140),
        totalAmount: quote.amount,
        currency: 'INR',
        paymentStatus: 'paid',
        orderStatus: 'in_progress',
        milestones: quote.milestones.map((m, idx) => ({
          ...m,
          status: idx === 0 ? 'in_progress' : 'pending',
        })),
        updates: [],
        createdAt: now,
        updatedAt: now,
      };

      const paymentRec: PaymentRecord = {
        id: paymentId,
        orderId,
        quotationId: quote.id,
        customerId: quote.customerId,
        creatorId: quote.creatorId,
        creatorUid: quote.creatorUid || 'creator_kavya',
        razorpayOrderId: payload.razorpayOrderId,
        razorpayPaymentId: payload.razorpayPaymentId,
        signatureVerified: true,
        amount: quote.amount,
        currency: 'INR',
        status: 'paid',
        createdAt: now,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setPayments((prev) => [paymentRec, ...prev]);
      setRequests((prev) =>
        prev.map((r) => (r.id === quote.requestId ? { ...r, status: 'in_progress', updatedAt: now } : r))
      );

      if (firebaseUser?.emailVerified) {
        try {
          const { updates: _updates, ...orderDocData } = newOrder;
          await setDoc(doc(db, 'orders', orderId), orderDocData);
          await setDoc(doc(db, 'payments', paymentId), paymentRec);
          await updateDoc(doc(db, 'customRequests', quote.requestId), {
            status: 'in_progress',
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
        }
      }

      const creator = creators.find((c) => c.id === quote.creatorId);
      if (creator) {
        await pushNotification({
          userId: creator.userId,
          type: 'payment',
          title: 'Payment Verified — Order Started',
          message: `₹${quote.amount.toLocaleString('en-IN')} verified for "${quote.requestTitle}". Order #${orderId} is now in progress.`,
          linkTo: `/orders/${orderId}`,
        });
      }

      await pushNotification({
        userId: quote.customerId,
        type: 'order',
        title: 'Order Confirmed',
        message: `Your order #${orderId} with ${quote.creatorName} has begun.`,
        linkTo: `/orders/${orderId}`,
      });

      return newOrder;
    },
    [quotations, orders, creators, firebaseUser, pushNotification]
  );

  const updateOrderMilestone = useCallback(
    async (
      orderId: string,
      milestoneId: string,
      status: 'pending' | 'in_progress' | 'completed',
      progressNote: string,
      imageUrl?: string
    ) => {
      const now = new Date().toISOString();
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      const milestone = targetOrder.milestones.find((m) => m.id === milestoneId);
      const nextMilestones = targetOrder.milestones.map((m) => {
        if (m.id !== milestoneId) return m;
        if (status === 'completed') {
          return { ...m, status, completedAt: now };
        }
        const { completedAt: _removed, ...rest } = m;
        return { ...rest, status };
      });
      const allDone = nextMilestones.every((m) => m.status === 'completed');
      const nextOrderStatus = allDone ? 'completed' : targetOrder.orderStatus;
      const updateId = `upd_${Date.now()}`;
      const trimmedNote = clampStr(progressNote, 1500);
      const safeNote = trimmedNote.length >= 2 ? trimmedNote : `${trimmedNote} update`.trim();
      const trimmedImage = imageUrl ? clampStr(imageUrl, 500) : '';
      const nextUpdate: Order['updates'][number] = {
        id: updateId,
        orderId,
        authorId: currentUser?.uid || targetOrder.creatorUid || targetOrder.creatorId,
        authorName: clampStr(targetOrder.creatorName, 100),
        milestoneTitle: clampStr(milestone?.title || 'Progress Update', 140),
        note: safeNote,
        ...(trimmedImage ? { imageUrl: trimmedImage } : {}),
        createdAt: now,
      };

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                milestones: nextMilestones,
                orderStatus: nextOrderStatus,
                updates: [nextUpdate, ...o.updates],
                updatedAt: now,
              }
            : o
        )
      );

      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            milestones: nextMilestones,
            orderStatus: nextOrderStatus,
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
        try {
          await setDoc(doc(db, 'orders', orderId, 'updates', updateId), nextUpdate);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}/updates/${updateId}`);
        }
      }

      await pushNotification({
        userId: targetOrder.customerId,
        type: 'milestone',
        title: `Milestone Updated: ${milestone?.title || 'Project'}`,
        message: progressNote,
        linkTo: `/orders/${orderId}`,
      });
    },
    [orders, currentUser, firebaseUser, pushNotification]
  );

  const submitOrderDelivery = useCallback(
    async (orderId: string, deliveryNote: string, deliveryFileUrl?: string) => {
      const now = new Date().toISOString();
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      const completedMilestones = targetOrder.milestones.map((m) => ({
        ...m,
        status: 'completed' as const,
        completedAt: m.completedAt || now,
      }));

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: 'delivered',
                deliveryNote: clampStr(deliveryNote, 1500),
                deliveryFileUrl: deliveryFileUrl ? clampStr(deliveryFileUrl, 500) : undefined,
                milestones: completedMilestones,
                updatedAt: now,
              }
            : o
        )
      );

      setRequests((prev) =>
        prev.map((r) => (r.id === targetOrder.requestId ? { ...r, status: 'delivered', updatedAt: now } : r))
      );

      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            orderStatus: 'delivered',
            deliveryNote: clampStr(deliveryNote, 1500),
            deliveryFileUrl: deliveryFileUrl ? clampStr(deliveryFileUrl, 500) : '',
            milestones: completedMilestones,
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      }

      await pushNotification({
        userId: targetOrder.customerId,
        type: 'delivery',
        title: 'Final Delivery Submitted',
        message: `${targetOrder.creatorName} delivered "${targetOrder.title}". Please confirm delivery.`,
        linkTo: `/orders/${orderId}`,
      });
    },
    [orders, firebaseUser, pushNotification]
  );

  const confirmOrderDelivery = useCallback(
    async (orderId: string) => {
      const now = new Date().toISOString();
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, customerConfirmedAt: now, updatedAt: now } : o
        )
      );

      setCreators((prev) =>
        prev.map((c) =>
          c.id === targetOrder.creatorId ? { ...c, completedOrders: c.completedOrders + 1 } : c
        )
      );

      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            customerConfirmedAt: now,
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      }

      const creator = creators.find((c) => c.id === targetOrder.creatorId);
      if (creator) {
        await pushNotification({
          userId: creator.userId,
          type: 'delivery',
          title: 'Customer Confirmed Delivery',
          message: `${targetOrder.customerName} confirmed receipt of "${targetOrder.title}".`,
          linkTo: `/orders/${orderId}`,
        });
      }
    },
    [orders, creators, firebaseUser, pushNotification]
  );

  const subscribeOrderUpdates = useCallback(
    (orderId: string) => {
      if (!authReady || !firebaseUser || !firebaseUser.emailVerified) {
        return () => {};
      }
      return onSnapshot(
        query(collection(db, 'orders', orderId, 'updates'), limit(50)),
        (snap) => {
          const loaded = snap.docs
            .map((d) => d.data() as Order['updates'][number])
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, updates: loaded } : o))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `orders/${orderId}/updates`)
      );
    },
    [authReady, firebaseUser]
  );

  const submitReview = useCallback(
    async (payload: { orderId: string; creatorId: string; rating: number; comment: string }) => {
      if (!currentUser) return;
      const creator = creators.find((c) => c.id === payload.creatorId);
      const id = `rev_${Date.now()}`;
      const nextReview: Review = {
        id,
        orderId: payload.orderId,
        customerId: currentUser.uid,
        customerName: clampStr(currentUser.name, 100),
        creatorId: payload.creatorId,
        creatorName: clampStr(creator?.displayName || 'Creator', 100),
        rating: Math.min(5, Math.max(1, payload.rating)),
        comment: clampStr(payload.comment, 1000),
        isModerated: false,
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [nextReview, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'reviews', id), nextReview);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
        }
      }

      if (creator) {
        const nextCount = creator.reviewCount + 1;
        const nextAvg = Number(
          ((creator.ratingAvg * creator.reviewCount + payload.rating) / nextCount).toFixed(1)
        );
        setCreators((prev) =>
          prev.map((c) =>
            c.id === creator.id ? { ...c, ratingAvg: nextAvg, reviewCount: nextCount } : c
          )
        );
        await pushNotification({
          userId: creator.userId,
          type: 'review',
          title: `New ${payload.rating}★ Review Received`,
          message: `${currentUser.name} reviewed your completed commission.`,
          linkTo: '/reviews',
        });
      }
    },
    [currentUser, creators, firebaseUser, pushNotification]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'notifications', id), { isRead: true });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
        }
      }
    },
    [firebaseUser]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) return;
    const unread = notifications.filter((n) => n.userId === currentUser.uid && !n.isRead);
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.uid ? { ...n, isRead: true } : n))
    );
    if (firebaseUser?.emailVerified && unread.length > 0) {
      try {
        const batch = writeBatch(db);
        unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { isRead: true }));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'notifications');
      }
    }
  }, [currentUser, notifications, firebaseUser]);

  const toggleCreatorVerification = useCallback(
    async (creatorId: string) => {
      const target = creators.find((c) => c.id === creatorId);
      if (!target) return;
      const nextVal = !target.isVerified;
      setCreators((prev) =>
        prev.map((c) => (c.id === creatorId ? { ...c, isVerified: nextVal } : c))
      );
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await updateDoc(doc(db, 'creatorProfiles', creatorId), { isVerified: nextVal });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `creatorProfiles/${creatorId}`);
        }
      }
    },
    [creators, firebaseUser, currentUser]
  );

  const toggleUserActive = useCallback(
    async (userId: string) => {
      const target = users.find((u) => u.uid === userId);
      if (!target) return;
      const nextVal = !target.isActive;
      setUsers((prev) => prev.map((u) => (u.uid === userId ? { ...u, isActive: nextVal } : u)));
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await updateDoc(doc(db, 'users', userId), {
            isActive: nextVal,
            updatedAt: new Date().toISOString(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
        }
      }
    },
    [users, firebaseUser, currentUser]
  );

  const addCategory = useCallback(
    async (payload: {
      name: string;
      description: string;
      startingBudget: number;
      accentLabel: string;
    }) => {
      const id = `cat_${Date.now()}`;
      const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const next: Category = {
        id,
        name: clampStr(payload.name, 80),
        slug: clampStr(slug, 80),
        description: clampStr(payload.description, 400),
        artworkCount: 0,
        startingBudget: payload.startingBudget,
        accentLabel: clampStr(payload.accentLabel, 80),
        isActive: true,
      };
      setCategories((prev) => [...prev, next]);
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await setDoc(doc(db, 'categories', id), next);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
        }
      }
    },
    [firebaseUser, currentUser]
  );

  const toggleCategoryActive = useCallback(
    async (categoryId: string) => {
      const target = categories.find((c) => c.id === categoryId);
      if (!target) return;
      const nextVal = !target.isActive;
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, isActive: nextVal } : c))
      );
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await updateDoc(doc(db, 'categories', categoryId), { isActive: nextVal });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `categories/${categoryId}`);
        }
      }
    },
    [categories, firebaseUser, currentUser]
  );

  const submitReport = useCallback(
    async (payload: {
      targetType: ReportItem['targetType'];
      targetId: string;
      targetLabel: string;
      reason: string;
      details: string;
    }) => {
      const id = `rep_${Date.now()}`;
      const next: ReportItem = {
        id,
        reporterId: currentUser?.uid || 'guest',
        reporterName: clampStr(currentUser?.name || 'Guest Visitor', 100),
        targetType: payload.targetType,
        targetId: clampStr(payload.targetId, 128),
        targetLabel: clampStr(payload.targetLabel, 140),
        reason: clampStr(payload.reason, 140),
        details: clampStr(payload.details, 2000),
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setReports((prev) => [next, ...prev]);

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'reports', id), next);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
        }
      }
    },
    [currentUser, firebaseUser]
  );

  const updateReportStatus = useCallback(
    async (reportId: string, status: ReportItem['status'], adminNote?: string) => {
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status, adminNote: adminNote ?? r.adminNote } : r))
      );
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await updateDoc(doc(db, 'reports', reportId), {
            status,
            adminNote: clampStr(adminNote || '', 1000),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
        }
      }
    },
    [firebaseUser, currentUser]
  );

  const moderateReview = useCallback(
    async (reviewId: string) => {
      const target = reviews.find((r) => r.id === reviewId);
      if (!target) return;
      const nextVal = !target.isModerated;
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, isModerated: nextVal } : r))
      );
      if (firebaseUser?.emailVerified && currentUser?.role === 'admin') {
        try {
          await updateDoc(doc(db, 'reviews', reviewId), { isModerated: nextVal });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `reviews/${reviewId}`);
        }
      }
    },
    [reviews, firebaseUser, currentUser]
  );

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter((n) => n.userId === currentUser.uid && !n.isRead).length;
  }, [currentUser, notifications]);

  const value: MarketplaceContextValue = {
    authReady,
    isFirebaseAuthenticated,
    emailVerificationPending,
    currentUser,
    users,
    creators,
    categories,
    artworks,
    wishlists,
    requests,
    quotations,
    orders,
    payments,
    notifications,
    reviews,
    reports,
    unreadCount,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    changePassword,
    hasPasswordProvider,
    resendVerificationEmail,
    refreshAuthVerification,
    loginWithRole,
    signupUser,
    logout,
    updateCurrentUser,
    updateCreatorProfile,
    toggleWishlist,
    isWishlisted,
    addArtwork,
    toggleArtworkAvailability,
    deleteArtwork,
    createCustomRequest,
    markRequestViewed,
    sendQuotation,
    respondToQuotation,
    finalizeVerifiedOrderPayment,
    updateOrderMilestone,
    submitOrderDelivery,
    confirmOrderDelivery,
    subscribeOrderUpdates,
    submitReview,
    markNotificationRead,
    markAllNotificationsRead,
    toggleCreatorVerification,
    toggleUserActive,
    addCategory,
    toggleCategoryActive,
    submitReport,
    updateReportStatus,
    moderateReview,
  };

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within MarketplaceProvider');
  }
  return ctx;
}
