export interface Inquiry {
  name: string;
  contact: string;
  task: string;
}
// Здесь подключается POST к серверу/CRM. Демонстрация ничего не отправляет.
export async function submitInquiry(
  _inquiry: Inquiry,
): Promise<{ mode: "demo" }> {
  return { mode: "demo" };
}
