export type UserRole = "buyer" | "seller" | "admin";
export type AccountStatus = "active" | "blocked";
export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface SellerProfile {
  storeName: string;
  storeDescription: string;
  contactEmail: string;
  contactPhone: string;
  portfolioUrl: string;
  applicationStatus: "none" | "pending" | "approved" | "rejected";
  rejectionReason: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  verificationStatus: "none" | "pending" | "approved" | "rejected";
  verificationNote: string;
  verifiedAt: string | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
  status: AccountStatus;
  phone: string;
  bio: string;
  wishlist: string[];
  sellerProfile: SellerProfile | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductUpdateEntry {
  version: string;
  note: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string;
  categoryId?: string;
  categoryName: string;
  sellerId: string;
  sellerName: string;
  sellerVerified?: boolean;
  thumbnailUrl: string;
  previewImages?: string[];
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  fileType: string;
  fileSize?: string;
  tags?: string[];
  software?: string[];
  status?: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  isFeatured?: boolean;
  version?: string;
  updateHistory?: ProductUpdateEntry[];
  lastUpdatedAt?: string | null;
  createdAt?: string | null;
}

export interface FeaturedCreator {
  id: string;
  displayName: string;
  ownerName: string;
  image: string;
  bio: string;
  isVerified: boolean;
  productCount: number;
  totalSales: number;
  avgRating: number;
}

export interface ReviewItem {
  id: string;
  productId: string;
  productTitle?: string;
  productSlug?: string;
  productThumbnail?: string;
  buyerId?: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  slug: string;
  thumbnailUrl: string;
  categoryName: string;
  fileType: string;
  sellerId: string;
  sellerName: string;
  unitPrice: number;
  discountPrice: number | null;
  quantity: number;
  grossAmount: number;
  commissionAmount: number;
  netAmount: number;
  purchasedVersion?: string;
  latestVersion?: string;
  hasUpdate?: boolean;
  latestUpdateNote?: string;
  fileSize?: string;
  lastDownloadedAt?: string | null;
  downloadCount?: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  buyerId?: string;
  buyerName?: string;
  buyerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  finalAmount: number;
  currency: string;
  paymentGateway: string;
  paymentRef: string;
  orderStatus: "pending" | "paid" | "failed" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
  createdAt: string;
}

export interface PaymentLog {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  buyerEmail: string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  validationMeta: Record<string, unknown>;
  validatedAt: string | null;
  createdAt: string;
}

export interface CouponRecord {
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
