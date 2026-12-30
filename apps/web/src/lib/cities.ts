import cities from "../../public/cities.json";
import type { City } from "@/features/location/LocationPicker";

const bySlug = new Map((cities as City[]).map((c) => [c.slug, c]));

export function getCity(slug: string) {
  return bySlug.get(slug);
}