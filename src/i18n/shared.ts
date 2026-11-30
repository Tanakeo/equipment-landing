// Данные, общие для всех языков. Тексты — в ./locales/.
export const sections = {
  equipment: true,
  process: true,
  expertise: true,
  grants: true,
  projects: true,
  trust: true,
  about: true,
  reviews: true,
  faq: true,
  contacts: true,
};
export const contactDetails = {
  phone: null as string | null,
  whatsapp: null as string | null,
  email: null as string | null,
};
export const images = {
  // Иллюстрации, сгенерированные Higgsfield. Не выдавать за объекты компании:
  // для кейсов нужны только настоящие фотографии.
  hero: "/images/hero-line.webp",
  about: "/images/plant-hall.webp",
  packaging: "/images/line-packaging.webp",
  food: "/images/line-food.webp",
  materials: "/images/line-materials.webp",
  chemical: "/images/line-chemical.webp",
  other: "/images/line-robotics.webp",
};

// Кадры видео первого экрана: при прокрутке они сменяются, как в ролике.
// null — первый экран показывает только фото.
export const heroFrames: { count: number; desktop: string } | null = {
  count: 48,
  desktop: "/hero-frames/d/",
};
