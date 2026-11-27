export interface Review {
  id: string;
  name: string;
  company: string;
  rating: number;
  text: string;
  example?: boolean;
}
const KEY = "equipment-reviews-v1";
// Замените этот адаптер API-запросами при подключении хранения и модерации.
export function getReviews(): Review[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter((v): v is Review =>
        Boolean(
          v &&
          typeof v.id === "string" &&
          typeof v.name === "string" &&
          typeof v.company === "string" &&
          typeof v.text === "string" &&
          Number.isInteger(v.rating) &&
          v.rating >= 1 &&
          v.rating <= 5,
        ),
      )
      .map((v) => ({ ...v, example: false }));
  } catch {
    return [];
  }
}
export function addReview(input: Omit<Review, "id" | "example">): Review {
  const review = { ...input, id: crypto.randomUUID() };
  localStorage.setItem(KEY, JSON.stringify([review, ...getReviews()]));
  return review;
}
