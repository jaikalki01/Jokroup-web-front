
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  category: string;
  subcategory: string;
  colors: string[];
  sizes: string[];
  in_stock: boolean;
  rating: number;
  reviews: number;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  createdAt: string;
  images_by_color?: string;
  // New fields
  highlights?: string[] | string; // Can be array or string (will parse)
  specifications?: Record<string, string> | string; // Key-value pairs or string
  details?: string;
};
export type User = {
  id: string;
  first_name: string;  // Changed from firstName to match database
  last_name: string;   // Changed from lastName to match database
  email: string;
  password: string;
  role: 'user' | 'admin';
  avatar?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  region?: string;
  postal_code?: string;
  country?: string;
  created_at: string;  // Changed from createdAt to match database
  token?: string;
  // Keep addresses array for compatibility if needed
  addresses?: Address[];
};
export interface AuthResponse {
  user: User;
  token: string;
}
// Keep the Address type for shipping addresses if you have separate shipping addresses
export type Address = {
  id: string;
  userId: string;
  type: 'shipping' | 'billing';
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  region?: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
};

export type CartItem = {
  id: string;
  productId: string;
  quantity: number;
  color: string;
  size: string;
}

export type WishlistItem = {
  id: string;
  productId: string;
}

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string; // Added description property
  image?: string; // Added image property
  productCount?: number; // Added productCount property
  subcategories?: Category[];
}

export type Coupon = {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minimumPurchase?: number;
  validFrom: string;
  validTo: string;
  maxUses?: number;
  usedCount: number;
  active: boolean;
}




export interface PaginatedCategoryResponse {
  data: Category[];
  total: number;
  page: number;
  limit: number;
}

type ApiResponse = {
  data: Category[];
  total: number;
  page: number;
  limit: number;
}