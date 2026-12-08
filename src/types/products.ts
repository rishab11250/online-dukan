export type ProductVariant = {
  name: string;
  value: string;
};

export type ProductDTO = {
  id: string;
  legacyId?: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  image: string;
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
};

export type ProductType = ProductDTO;
export type Product = ProductDTO;

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ProductListResponse = {
  success: true;
  data: ProductDTO[];
  pagination: PaginationMeta;
};

export type ProductResponse = {
  success: true;
  data: ProductDTO;
};

export type CartItemDTO = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
};

export type ActionResult<T = undefined> = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};
