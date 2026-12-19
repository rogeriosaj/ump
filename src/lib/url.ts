/** Monta um caminho interno respeitando o `base` do Astro (ex.: /ump/ no GitHub Pages). */
export function url(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
