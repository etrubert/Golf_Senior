/* Petit moteur d'affichage : lit le modèle ci-dessus et met la page à jour, sans bibliothèque */
export class DCLogic {
  constructor(p) {
    this.props = p || {};
  }
  setState(x) {
    Object.assign(this.state, x);
    this.props.dessiner();
  }
}
const VIDES = /^(input|br|img|hr|meta|link)$/,
  SVG = "http://www.w3.org/2000/svg";
const deco = (s) =>
  s.replace(
    /&(amp|lt|gt|quot|#39|nbsp);/g,
    (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: "\u00a0" })[e],
  );
const morceaux = (s) => {
  const p = [];
  let i = 0;
  for (const m of s.matchAll(/\{\{\s*([\w$.]+)\s*\}\}/g)) {
    if (m.index > i) p.push(deco(s.slice(i, m.index)));
    p.push(m[1].split("."));
    i = m.index + m[0].length;
  }
  if (i < s.length) p.push(deco(s.slice(i)));
  return p;
};
let num = 0;
export function lireModele(s) {
  const racine = { c: [] },
    pile = [racine];
  for (const m of s.matchAll(/<!--[\s\S]*?-->|<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|[^<]+/g)) {
    const haut = pile[pile.length - 1];
    if (m[1]) pile.pop();
    else if (m[2]) {
      const n = { id: ++num, t: m[2], a: [], c: [] };
      for (const a of (m[3] || "").matchAll(/([\w:-]+)(?:="([^"]*)")?/g))
        if (!a[1].startsWith("hint-")) n.a.push([a[1], morceaux(a[2] ?? "")]);
      haut.c.push(n);
      if (!m[4] && !VIDES.test(m[2])) pile.push(n);
    } else if (!m[0].startsWith("<!") && (m[0].trim() || !m[0].includes("\n")))
      haut.c.push({ id: ++num, x: morceaux(m[0].replace(/\s+/g, " ")) });
  }
  return racine.c;
}
const val = (p, v) => (typeof p === "string" ? p : p.reduce((o, k) => (o == null ? o : o[k]), v));
const valeur = (ps, v) =>
  ps.length === 1 && typeof ps[0] !== "string" ? val(ps[0], v) : ps.map((p) => val(p, v) ?? "").join("");
const attr = (n, k) => (n.a.find((a) => a[0] === k) || [])[1];
export function deplier(noeuds, v, cle, out) {
  for (const n of noeuds) {
    const k = cle + "/" + n.id;
    if (n.t === "sc-if") {
      if (valeur(attr(n, "value"), v)) deplier(n.c, v, k, out);
    } else if (n.t === "sc-for") {
      const nom = attr(n, "as")[0];
      (valeur(attr(n, "list"), v) || []).forEach((e, i) =>
        deplier(n.c, { ...v, [nom]: e, $index: i }, k + "." + i, out),
      );
    } else out.push({ k, n, v });
  }
  return out;
}
function poser(el, nom, x) {
  if (nom === "ref") {
    if (!el._ref) {
      el._ref = 1;
      x(el);
    }
    return;
  }
  if (/^on[A-Z]/.test(nom)) {
    const ev = nom === "onChange" ? "input" : nom.slice(2).toLowerCase();
    if (!el["_" + ev]) el.addEventListener(ev, (e) => el["_" + ev](e));
    el["_" + ev] = x;
    return;
  }
  if (nom === "value") {
    if (el.value !== String(x ?? "")) el.value = x ?? "";
    return;
  }
  if (nom === "disabled") {
    el.disabled = !!x;
    return;
  }
  if (x == null) {
    el.removeAttribute(nom);
    return;
  }
  if (el.getAttribute(nom) !== String(x)) el.setAttribute(nom, x);
}
export function mettreAJour(parent, liste, svg) {
  const avant = new Map([...parent.childNodes].map((e) => [e._k, e])),
    garde = new Set(liste.map((o) => o.k));
  for (const [k, e] of avant) if (!garde.has(k)) e.remove();
  liste.forEach((o, i) => {
    const n = o.n;
    let e = avant.get(o.k);
    if (n.x) {
      const t = n.x.map((p) => val(p, o.v) ?? "").join("");
      if (!e) {
        e = document.createTextNode(t);
        e._k = o.k;
      } else if (e.data !== t) e.data = t;
    } else {
      const enSvg = svg || n.t === "svg";
      if (!e) {
        e = enSvg ? document.createElementNS(SVG, n.t) : document.createElement(n.t);
        e._k = o.k;
      }
      for (const [a, ps] of n.a) poser(e, a, valeur(ps, o.v));
      mettreAJour(e, deplier(n.c, o.v, "", []), enSvg);
    }
    if (parent.childNodes[i] !== e) parent.insertBefore(e, parent.childNodes[i] || null);
  });
}
