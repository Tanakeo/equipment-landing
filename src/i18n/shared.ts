// Данные, общие для всех языков. Тексты — в ./locales/.
export const sections = {
  equipment: true,
  process: true,
  expertise: true,
  grants: true,
  projects: true,
  // Скрыты, пока нет данных: «Выберите задачу» повторяет выбор темы в форме,
  // «Компания в фактах» и «Отзывы» пока из заглушек, «О компании» повторяет первый экран.
  leads: false,
  trust: false,
  about: false,
  reviews: false,
  faq: true,
  contacts: true,
};
export const contactDetails = {
  phone: "+7 776 333 00 11" as string | null,
  whatsapp: "+7 776 333 00 11" as string | null,
  // Telegram по номеру: ссылка t.me/+77763330011.
  telegram: "+7 776 333 00 11" as string | null,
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
  // Реальные фото установок от заказчика.
  projectPiles: "/images/project-piles.webp",
  projectConcrete: "/images/project-concrete-plant.webp",
  projectCages: "/images/project-cage-machine.webp",
};

// Кадры видео первого экрана: при прокрутке они сменяются, как в ролике.
// null — первый экран показывает только фото.
export const heroFrames: { count: number; desktop: string } | null = {
  count: 48,
  desktop: "/hero-frames/d/",
};
