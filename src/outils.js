/* Petites fonctions partagées : dates, nombres, mémoire du téléphone */
export const $ = (i) => document.getElementById(i);
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const ls = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem('golf.' + k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('golf.' + k, JSON.stringify(v));
    } catch {}
  },
};
export const day = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
};
export const fd = (s) => {
  const [a, b, c] = String(s).split('-').map(Number);
  return new Date(a, b - 1, c).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
};
export const f1 = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 }),
  sg = (x) => {
    const r = Math.round(x * 10) / 10;
    return r ? (r > 0 ? '+' : '−') + f1(Math.abs(r)) : 'Par';
  },
  pc = (x) => Math.round(x * 100) + '\u00a0%';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
