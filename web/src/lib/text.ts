/** Quita tildes y pasa a minúsculas: "Pokémon" → "pokemon". */
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/** Slug: minúsculas, sin tildes, espacios y símbolos → guiones (D-17). */
export const slugify = (s: string) =>
  normalize(s)
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Porcentaje de avance: floor(completados / total × 100); 0 pasos → 0 % (D-09). */
export const progressPercent = (done: number, total: number) =>
  total <= 0 ? 0 : Math.floor((Math.min(done, total) / total) * 100)
