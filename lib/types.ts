/**
 * Shape returned by the mock warehouse API:
 * https://6776992512a55a9a7d0c4868.mockapi.io/products
 *
 * Flutter analogy: this is the equivalent of a `Product` model class you'd
 * generate from a JSON schema (e.g. with `json_serializable`) — a plain data
 * shape, no behavior attached.
 */
export type Product = {
  id: string;
  productName: string;
  productVariant: string;
  productPrice: number;
};

export const PRODUCT_VARIANTS = ["Small", "Medium", "Large", "Extra Large"] as const;
export type ProductVariantFilter = (typeof PRODUCT_VARIANTS)[number];

export const PRODUCT_SORTS = [
  { value: "default", label: "Default order", sortBy: undefined, order: undefined },
  { value: "name-asc", label: "Name (A–Z)", sortBy: "productName", order: "asc" },
  { value: "name-desc", label: "Name (Z–A)", sortBy: "productName", order: "desc" },
  { value: "price-asc", label: "Price (low to high)", sortBy: "productPrice", order: "asc" },
  { value: "price-desc", label: "Price (high to low)", sortBy: "productPrice", order: "desc" },
] as const;
export type ProductSortValue = (typeof PRODUCT_SORTS)[number]["value"];

/** Query parameters accepted by `getProducts` — mirrors what's encoded in `/products`'s URL search params. */
export type ProductQuery = {
  search?: string;
  variant?: ProductVariantFilter;
  sort?: ProductSortValue;
  page?: number;
  limit?: number;
};

export type ProductPage = {
  items: Product[];
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
};

/** Static personal info rendered as the 5 required home-page cards. */
export type ProfileField = {
  key: string;
  label: string;
  value: string;
  icon: "user" | "calendar" | "mail" | "phone" | "graduation-cap";
};
