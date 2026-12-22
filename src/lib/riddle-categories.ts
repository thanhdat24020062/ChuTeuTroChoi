export const CATEGORY_IDS = [
  "con-vat",
  "do-vat",
  "cay-qua",
  "thien-nhien",
  "con-nguoi",
  "chu-nghia",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  "con-vat": "Con vật",
  "do-vat": "Đồ vật",
  "cay-qua": "Cây, hoa, quả",
  "thien-nhien": "Thiên nhiên",
  "con-nguoi": "Con người",
  "chu-nghia": "Chữ nghĩa & đố vui",
};

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function categoryLabel(value: string): string {
  return isCategoryId(value) ? CATEGORY_LABELS[value] : value;
}
