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

/** Static personal info rendered as the 5 required home-page cards. */
export type ProfileField = {
  key: string;
  label: string;
  value: string;
  icon: "user" | "calendar" | "mail" | "phone" | "graduation-cap";
};
