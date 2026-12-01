export const business = {
  name: "iL Solar",
  ceo: "Satish Chintalapudi",
  phone: "+91 94403 16267",
  tel: "+919440316267",
  address: "P464+M2W, Agraharam, Eluru, Andhra Pradesh 534002",
  map: "https://www.google.com/maps/search/?api=1&query=P464%2BM2W%20Agraharam%20Eluru",
  rating: 5,
  reviewCount: 5,
};
export const categories = ["Residential", "Commercial", "Industrial", "Rooftop", "Ground-mounted"] as const;
export type Project = {
  id: string;
  title: string;
  category: typeof categories[number];
  description: string;
  images: string[];
  slug: string;
  location: string | null;
  capacity_kw: number | null;
  completed_on: string | null;
  image_alts: string[];
  comparison_images: string[] | null;
};
export function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000");
}
