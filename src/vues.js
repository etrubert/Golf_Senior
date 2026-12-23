/* Les écrans : chaque fonction v... renvoie le HTML d'un onglet */
import { FB, H, TEES, FN, mt } from './parcours.js';
import { $, esc, day, fd, f1, sg } from './outils.js';
import { S, D, tee, cur, team, rounds, card, mem, of, and, round } from './etat.js';
import { stats, ST, res, classement, PARTIES_MIN } from './stats.js';

export const opts = (l, v) =>
  l
    .map(
      ([a, b]) =>
        `<option value="${esc(a)}"${String(a) === String(v ?? '') ? ' selected' : ''}>${esc(b)}</option>`,
    )
    .join('');
export const rName = (r) => fd(r.d) + ' : ' + and(mem(r).map((p) => p.n)) + (r.c === FN ? '' : ', ' + r.c);
export const mark = (s, p) =>
  s ? `<span class="n ${s < p ? 'u' : s === p + 1 ? 'o' : s > p + 1 ? 'oo' : ''}">${esc(s)}</span>` : '·';
export const btn = (a, v, l, on, x = '') =>
  `<button id="${a}-${v}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}" ${x}>${l}</button>`;
export const empty = (t, p, to = 'parties') =>
  `<section><h1>${t}</h1><p>${p}</p><div><button class="go" data-a="tab" data-v="${to}">${to === 'equipe' ? "Créer l'équipe" : 'Voir les parties'}</button></div></section>`;

export function flag(n) {
  return `<svg viewBox="0 0 600 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 200V150Q150 95 330 128T600 92V200Z" fill="#2f7d43"/><path d="M190 200Q290 134 450 140T600 128V200Z" fill="#57a35c"/><ellipse cx="478" cy="164" rx="98" ry="19" fill="#8fce7f"/><path d="M330 152q20-15 46-7t30 11q-44 10-76-4Z" fill="#efdca4"/><ellipse cx="506" cy="168" rx="44" ry="3.5" fill="#5d9c55"/><rect x="464" y="26" width="5" height="139" rx="2" fill="#fff"/><path d="M469 28L548 54L469 82Z" fill="#d8322a"/><text x="490" y="63" text-anchor="middle" fill="#fff" font-size="25" font-weight="800" font-family="Archivo,sans-serif">${n}</text><ellipse cx="466" cy="166" rx="10" ry="3" fill="#14532f"/><circle cx="424" cy="163" r="6" fill="#fff"/></svg>`;
}

export function vSaisie() {
  const T = team(),
    R = rounds();
  if (!T.length)
    return empty("Commençons par l'équipe", 'Ajoutez les noms des joueurs, puis créez une partie.', 'equipe');
  if (!R.length)
    return empty(
      "Aucune partie pour l'instant",
      'Créez une partie avec sa date et ses joueurs, et chacun pourra remplir sa carte.',
    );
  if (!T.some((p) => p.id === S.me)) S.me = S.demo ? T[0].id : null;
  if (!S.me) {
    const g = round(S.round);
    return `<section><h1>Qui joue ?</h1><p>${g ? esc(rName(g)) + '. ' : ''}Choisissez votre nom : ce téléphone s'en souviendra.</p><label for="me">Je suis<select id="me" data-c="me"><option value="">Choisir mon nom</option>${opts((g ? mem(g).filter((p) => !p.off) : T).map((p) => [p.id, p.n]))}</select></label></section>`;
  }
  const mine = of(S.me),
    who = `<label for="me">Je suis<select id="me" data-c="me">${opts(
      T.map((p) => [p.id, p.n]),
      S.me,
    )}</select></label>`;
  if (!mine.length)
    return `<section><h1>Pas encore de partie pour vous</h1>${who}<p>Créez une partie et cochez votre nom parmi les joueurs.</p><div><button class="go" data-a="new">Nouvelle partie</button></div></section>`;
  if (!mine.some((r) => r.id === S.round)) S.round = mine[0].id;
  const pick = `<div class="two">${who}<label for="round">Partie<select id="round" data-c="round">${opts(
    mine.map((r) => [r.id, rName(r)]),
    S.round,
  )}</select></label></div>`;
  const r = round(S.round),
    c = card(r.id, S.me),
    t = stats([c]),
    n = S.hole || (S.hole = H.find((k) => !c.h[k]?.s) || 1),
    h = c.h[n] || {},
    P = r.pars[n - 1];
  const tot = `<div class="sum"><div><strong>${t.tot}</strong>coups</div><div><strong>${t.n ? sg(t.diff) : '–'}</strong>par rapport au par</div><div><strong>${t.n}/18</strong>trous remplis</div></div>`;
  const mode = `<div class="opt" role="group" aria-label="Mode de saisie">${btn('mode', 'trou', 'Trou par trou', S.mode !== 'fin')}${btn('mode', 'fin', 'Tout à la fin', S.mode === 'fin')}</div>`;
  let body;
  if (S.mode === 'fin') {
    const num = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i]);
    body = `<section class="grid"><table><thead><tr><th style="width:17%">Trou</th><th>Score</th><th>Putts</th><th>Fairway</th><th>Bunker</th></tr></thead><tbody>${H.map(
      (k) => {
        const x = c.h[k] || {},
          p = r.pars[k - 1];
        return `<tr><td><b>${k}</b> <small>par ${p}</small></td>
<td><select id="gs-${k}" data-c="gs" data-k="${k}" aria-label="Score trou ${k}">${opts([['', '–'], ...num(1, Math.max(20, x.s || 0))], x.s)}</select></td>
<td><select id="gp-${k}" data-c="gp" data-k="${k}" aria-label="Putts trou ${k}"${x.s ? '' : ' disabled'}>${opts([['', '–'], ...num(0, (x.s || 1) - 1)], x.p)}</select></td>
<td>${
          p > 3
            ? `<select id="gf-${k}" data-c="gf" data-k="${k}" aria-label="Fairway trou ${k}">${opts(
                [
                  ['', '–'],
                  [1, 'Oui'],
                  [0, 'Non'],
                ],
                x.f,
              )}</select>`
            : '<small>par 3</small>'
        }</td>
<td><select id="gb-${k}" data-c="gb" data-k="${k}" aria-label="Bunker trou ${k}">${opts([['', 'Non'], ...(x.p > 1 ? [] : [[1, 'Sauvé']]), [2, 'Raté']], x.b)}</select></td></tr>`;
      },
    ).join('')}</tbody></table></section>`;
  } else {
    const names = {
        [-3]: 'Albatros',
        [-2]: 'Eagle',
        [-1]: 'Birdie',
        0: 'Par',
        1: 'Bogey',
        2: 'Double bogey',
        3: 'Triple bogey',
      },
      d = h.s - P;
    body = `<section><div class="hole">${flag(n)}<div><b>Trou ${n}</b><span>Par ${P}${r.c === FN ? ', ' + mt(tee(), n) + ' m' : ''}</span></div><div><span>${h.s ? esc(h.s) + ' coups' + (h.s === 1 ? ' : trou en un' : names[d] ? ' : ' + names[d] : '') : 'À remplir'}</span></div></div>
<h3 id="ls">Nombre de coups</h3><div class="pad" role="group" aria-labelledby="ls">${H.slice(0, 11)
      .map((k) => btn('s', k, k, h.s === k, k === P ? 'class="par"' : ''))
      .join(
        '',
      )}${btn('s', 'plus', h.s > 11 ? esc(h.s) + '+' : '12+', h.s > 11, 'aria-label="12 coups ou plus, appuyer pour ajouter un coup"')}</div>
<h3 id="lp">Putts</h3><div class="pad" role="group" aria-labelledby="lp">${[0, 1, 2, 3, 4].map((k) => btn('p', k, k, h.p === k, !h.s || k >= h.s ? 'disabled' : '')).join('')}${btn('p', 'plus', h.p > 4 ? esc(h.p) + '+' : '5+', h.p > 4, !h.s || h.s < 6 ? 'disabled' : 'aria-label="5 putts ou plus, appuyer pour ajouter un putt"')}</div>
${P > 3 ? `<h3 id="lf">Fairway au départ</h3><div class="opt" role="group" aria-labelledby="lf">${btn('f', 1, 'Touché', h.f === 1)}${btn('f', 0, 'Manqué', h.f === 0)}</div>` : ''}
<h3 id="lb">Bunker de green</h3><div class="opt" role="group" aria-labelledby="lb">${btn('b', 0, 'Non', !h.b)}${btn('b', 1, 'Sauvé', h.b === 1, h.p > 1 ? 'disabled' : '')}${btn('b', 2, 'Raté', h.b === 2)}</div>
<small>Sauvé : une sortie et un putt au maximum.</small>
<div class="opt"><button id="prev" data-a="go" data-v="${n - 1}"${n < 2 ? ' disabled' : ''}>Précédent</button><button id="next" class="go" data-a="${n < 18 ? 'go' : 'tab'}" data-v="${n < 18 ? n + 1 : 'parties'}">${n < 18 ? 'Trou suivant' : 'Voir la partie'}</button></div></section>
<section><h2>Ma carte</h2><div class="strip">${H.map((k) => `<button id="h-${k}" data-a="go" data-v="${k}"${k === n ? ' aria-current="true"' : ''} aria-label="Trou ${k}${c.h[k]?.s ? ', ' + esc(c.h[k].s) + ' coups' : ''}">${k}<strong>${mark(c.h[k]?.s, r.pars[k - 1])}</strong></button>`).join('')}</div></section>`;
  }
  return `<section>${pick}${mode}</section>${body}<section>${tot}<small id="st" role="status"></small></section>`;
}

export function cardTable(c, r) {
  return [
    [1, 9],
    [10, 18],
  ]
    .map(([a, b]) => {
      const ks = H.slice(a - 1, b),
        sum = (f) => ks.reduce((x, k) => x + (f(k) || 0), 0);
      return `<div class="scroll"><table><tr><th>Trou</th>${ks.map((k) => `<th>${k}</th>`).join('')}<th>Total</th></tr><tr><td>Par</td>${ks.map((k) => `<td>${r.pars[k - 1]}</td>`).join('')}<td>${sum((k) => r.pars[k - 1])}</td></tr><tr><td>Score</td>${ks.map((k) => `<td>${mark(c.h[k]?.s, r.pars[k - 1])}</td>`).join('')}<td><b>${sum((k) => c.h[k]?.s) || '–'}</b></td></tr><tr><td>Putts</td>${ks.map((k) => `<td>${esc(c.h[k]?.p ?? '·')}</td>`).join('')}<td>${sum((k) => c.h[k]?.p) || '–'}</td></tr></table></div>`;
    })
    .join('');
}

const place = (x) => x.rang + (x.egal ? '=' : '');
const attente = (L) =>
  L.length
    ? `<p class="mut">Pas encore classés, il faut ${PARTIES_MIN} parties complètes : ${L.map((x) => esc(x.p.n)).join(', ')}.</p>`
    : '';

/* Classement général côté joueurs : sa place et son niveau face à l'équipe, sans le détail du capitaine */
function vGeneral(choix) {
  const { classes: C, attente: A } = classement(),
    moi = C.find((x) => x.p.id === S.me),
    autres = C.filter((x) => x !== moi);
  let titre = 'Pas encore de classement général',
    texte = '';
  if (C.length) {
    const tete = C.filter((x) => x.rang === 1);
    titre =
      and(tete.map((x) => esc(x.p.n))) +
      (tete.length > 1 ? ' sont les plus réguliers' : ' : le plus régulier');
  }
  if (moi && autres.length) {
    const d = Math.round((moi.val - autres.reduce((a, x) => a + x.val, 0) / autres.length) * 10) / 10;
    titre = `${esc(moi.p.n)}, ${moi.rang === 1 ? '1er' : moi.rang + 'e'}${moi.egal ? ' ex æquo' : ''} sur ${C.length}`;
    texte = `<p><b>${d ? f1(Math.abs(d)) + (Math.abs(d) >= 2 ? ' coups' : ' coup') + (d < 0 ? ' de mieux' : ' de plus') + ' que la moyenne des autres joueurs.' : 'Exactement au niveau moyen des autres joueurs.'}</b></p>`;
  }
  return `<section><h1>${titre}</h1>${texte}<p>Le plus régulier par rapport au par est devant : il faut jouer près du par, et le refaire à chaque partie.</p>${choix}</section>
${C.length ? `<section><h2>Classement général</h2><ol class="lead simple">${C.map((x) => `<li${x === moi ? ' class="first"' : ''}><div><span>${place(x)}</span><span><b>${esc(x.p.n)}</b>${x === moi ? ' <small>(vous)</small>' : ''}</span><span>${sg(x.val)}</span></div></li>`).join('')}</ol><small>Le chiffre : écart moyen au par, plus la variation d'une partie à l'autre. Le plus petit gagne.</small></section>` : ''}
${attente(A)}`;
}

export function vClass() {
  const R = rounds(),
    T = team();
  if (!R.length || !T.length)
    return empty('Pas encore de classement', "Il apparaîtra dès qu'une partie sera créée et remplie.");
  const days = [...new Set(R.map((x) => x.d))].filter((d) => R.filter((x) => x.d === d).length > 1),
    isD = days.includes(String(S.lb).slice(2));
  if (S.lb !== 'all' && !isD && !round(S.lb)) S.lb = 'all';
  const choix = `<label for="lb">Classement de<select id="lb" data-c="lb">${opts([['all', 'Toutes les parties'], ...days.map((d) => ['d:' + d, 'Journée du ' + fd(d)]), ...R.map((x) => [x.id, rName(x)])], S.lb)}</select></label>`;
  if (S.lb === 'all') return vGeneral(choix);

  /* Une partie ou une journée : stroke play brut, le moins de coups gagne */
  const set = isD ? R.filter((x) => x.d === S.lb.slice(2)) : [round(S.lb)];
  const L = cur()
    .players.filter((p) => set.some((x) => mem(x).includes(p)))
    .map((p) => {
      const rs = set.filter((x) => mem(x).includes(p)),
        cs = rs.map((x) => card(x.id, p.id)),
        t = stats(cs);
      return {
        p,
        t,
        c: cs[0],
        r: rs[0],
        ok: t.full.length > 0,
        val: t.diff,
        brut: t.tot,
      };
    });
  const done = L.filter((x) => x.ok).sort((a, b) => a.val - b.val),
    live = L.filter((x) => !x.ok && x.t.n).sort((a, b) => a.val - b.val || b.t.n - a.t.n),
    none = L.filter((x) => !x.t.n);
  const li = (x, rk, i) =>
    `<li${i === 0 ? ' class="first"' : ''}><button id="o-${esc(x.p.id)}" data-a="open" data-v="${esc(x.p.id)}" aria-expanded="${S.open === x.p.id}"><span>${rk}</span><span><b>${esc(x.p.n)}</b><br><small>${x.t.n === 18 ? '18 trous' : 'après ' + x.t.n + (x.t.n > 1 ? ' trous' : ' trou')}</small></span><span class="mut">${sg(x.val)}</span><span>${f1(x.brut)}</span></button>${S.open === x.p.id ? cardTable(x.c, x.r) : ''}</li>`;
  const head = done.length
    ? (() => {
        const w = done.filter((x) => x.val === done[0].val);
        return (
          w.map((x) => esc(x.p.n)).join(' et ') +
          (live.length ? ' en tête' : w.length > 1 ? ' gagnent' : ' gagne') +
          ', ' +
          sg(done[0].val)
        );
      })()
    : 'Partie en cours';
  return `<section><h1>${head}</h1><p>Stroke play brut : le moins de coups gagne. Il faut avoir rempli les 18 trous pour être classé.</p>${choix}</section>
${
  done.length
    ? `<section><h2>Classés</h2><ol class="lead">${done
        .map((x, i) => {
          const k = done.findIndex((y) => y.val === x.val);
          return li(x, k + 1 + (done.filter((y) => y.val === x.val).length > 1 ? '=' : ''), i);
        })
        .join('')}</ol><small>Touchez un joueur pour voir sa carte.</small></section>`
    : ''
}
${live.length ? `<section><h2>Encore sur le parcours</h2><ol class="lead">${live.map((x) => li(x, '–')).join('')}</ol></section>` : ''}
${none.length ? `<p class="mut">Carte vide : ${none.map((x) => esc(x.p.n)).join(', ')}.</p>` : ''}`;
}

/* Le même classement général côté capitaine, avec tout le détail */
function vRegularite() {
  const { classes: C, attente: A } = classement();
  return `<section><h2>Classement au plus régulier</h2>${
    C.length
      ? `<div class="scroll"><table style="min-width:640px"><thead><tr><th>Place</th><th>Joueur</th><th>Total</th><th>Écart moyen au par</th><th>Variation</th><th>Meilleure partie</th><th>Moins bonne</th><th>Parties</th></tr></thead><tbody>${C.map((x) => `<tr><td>${place(x)}</td><td><b>${esc(x.p.n)}</b></td><td><b>${sg(x.val)}</b></td><td>${sg(x.moy)}</td><td>± ${f1(x.ecart)}</td><td>${sg(x.best)}</td><td>${sg(x.worst)}</td><td>${x.t.full.length}</td></tr>`).join('')}</tbody></table></div><small>Total : écart moyen au par plus variation. Le plus petit est devant. Seules les parties de 18 trous comptent.</small>`
      : ''
  }${attente(A)}</section>`;
}

export function vCap() {
  const T = team(),
    R = rounds();
  const L = T.map((p) => ({ p, t: stats(of(p.id).map((r) => card(r.id, p.id))) }))
    .filter((x) => x.t.n)
    .sort((a, b) => a.t.v.rate - b.t.v.rate);
  if (!L.length)
    return empty(
      "Rien à analyser pour l'instant",
      "La forme des joueurs s'affichera après les premiers trous remplis.",
    );
  const mean = (k) => {
      const v = L.map((x) => x.t.v[k]).filter((x) => x != null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    },
    M = Object.fromEntries(['rate', ...ST.map((s) => s[0])].map((k) => [k, mean(k)]));
  const last = L[L.length - 1],
    max = Math.max(1, ...L.map((x) => x.t.v.rate));
  const ext = ST.map(([k, , , hi]) => {
    const v = L.map((x) => x.t.v[k]).filter((x) => x != null);
    if (v.length < 2) return [];
    const a = Math.min(...v),
      b = Math.max(...v);
    return a === b ? [] : hi ? [b, a] : [a, b];
  });
  return `<section><h1>${L.length > 1 ? esc(last.p.n) + ' est le plus en difficulté' : 'Forme de ' + esc(last.p.n)}</h1><p>Coups par rapport au par, ramenés à 18 trous, sur ${R.length > 1 ? 'les ' + R.length + ' parties' : 'une partie'}. Moyenne de l'équipe : <b>${sg(M.rate)}</b>.</p>
<div class="bars">${L.map((x, i) => `<button id="f-${esc(x.p.id)}" data-a="focus" data-v="${esc(x.p.id)}" class="${i === L.length - 1 && i ? 'low' : ''}" title="${esc(x.p.n)} : ${sg(x.t.v.rate)}, ${x.t.n} trous joués"><span>${esc(x.p.n)}</span><i style="width:${(Math.max(0, x.t.v.rate) / max) * 100}%"></i><em>${sg(x.t.v.rate)}</em></button>`).join('')}</div><small>Touchez un joueur pour ouvrir sa fiche.</small></section>
${vRegularite()}
<section><h2>Qui est fort, qui est faible, et où</h2><div class="scroll"><table style="min-width:640px"><thead><tr><th>Joueur</th>${['Brut moyen', 'Fairways', 'Greens', 'Putts', 'Up & down', 'Bunkers sauvés'].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${L.map(
    (x) =>
      `<tr><td><b>${esc(x.p.n)}</b></td>${ST.map(([k, , f], i) => {
        const v = x.t.v[k];
        return `<td class="${v == null ? '' : v === ext[i][0] ? 'top' : v === ext[i][1] ? 'bad' : ''}">${v == null ? '–' : f(v) + (v === ext[i][0] ? ' ▲' : v === ext[i][1] ? ' ▼' : '')}</td>`;
      }).join('')}</tr>`,
  ).join(
    '',
  )}</tbody></table></div><small>▲ meilleur de l'équipe, ▼ moins bon. Brut moyen : parties de 18 trous seulement.</small></section>
<details><summary>Comment les stats sont calculées</summary><p><b>Classement au plus régulier</b> : la variation dit de combien de coups les parties d'un joueur s'éloignent en moyenne de son propre niveau. Exemple : deux parties à +10 et +14 donnent +12 en moyenne, une variation de 2, donc un total de +14. <b>Green en régulation</b> : green atteint avec au moins deux coups d'avance sur le par (score moins putts). <b>Up & down</b> : green manqué, mais par ou mieux quand même. <b>Fairways</b> : par 4 et par 5 seulement. <b>Bunker sauvé</b> : une sortie et un putt au maximum.</p></details>`;
}

export const opp = (r, id) =>
  and(
    mem(r)
      .filter((p) => p.id !== id)
      .map((p) => esc(p.n)),
  );
export function vJoueurs() {
  const T = team();
  if (!T.length)
    return empty(
      "Aucun joueur pour l'instant",
      "Ajoutez les noms de l'équipe pour voir leurs fiches.",
      'equipe',
    );
  if (!T.some((p) => p.id === S.focus)) S.focus = T.some((p) => p.id === S.me) ? S.me : T[0].id;
  const p = T.find((x) => x.id === S.focus),
    mine = of(p.id),
    t = stats(mine.map((r) => card(r.id, p.id)));
  const pick = `<label for="focus">Joueur<select id="focus" data-c="focus">${opts(
    T.map((x) => [x.id, x.n]),
    S.focus,
  )}</select></label>`;
  if (!t.n)
    return `<section><h1>${esc(p.n)}</h1>${pick}<p>Pas encore de trou rempli. Ses statistiques apparaîtront ici.</p></section>`;
  const L = T.map((x) => (x.id === p.id ? t : stats(of(x.id).map((r) => card(r.id, x.id))))).filter(
      (x) => x.n,
    ),
    mean = (k) => {
      const a = L.map((x) => x.v[k]).filter((x) => x != null);
      return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
    };
  const gap =
    L.length < 2
      ? []
      : ST.slice(1)
          .map(([k, l, , hi]) => {
            const v = t.v[k],
              m = mean(k);
            if (v == null) return null;
            const a = L.map((x) => x.v[k]).filter((x) => x != null),
              sd = Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / a.length) || 1;
            return { l, z: (hi ? v - m : m - v) / sd };
          })
          .filter(Boolean)
          .sort((a, b) => a.z - b.z);
  const low = (x) => x.map((y) => y.l.toLowerCase()).join(', '),
    weak = gap.filter((x) => x.z < -0.3).slice(0, 2),
    good = gap
      .filter((x) => x.z > 0.3)
      .slice(-2)
      .reverse();
  const fu = t.full,
    prev = fu.slice(0, -1),
    ev = prev.length ? fu[fu.length - 1].diff - prev.reduce((a, x) => a + x.diff, 0) / prev.length : null;
  const dn = ['Eagle ou mieux', 'Birdie', 'Par', 'Bogey', 'Double ou plus'],
    dm = Math.max(...t.dist);
  const face = cur()
    .players.filter((o) => o.id !== p.id)
    .map((o) => {
      const w = [0, 0, 0];
      let n = 0;
      for (const r of mine) {
        if (!mem(r).includes(o)) continue;
        n++;
        const a = stats([card(r.id, p.id)]),
          b = stats([card(r.id, o.id)]);
        if (a.n === 18 && b.n === 18) w[a.tot < b.tot ? 0 : a.tot > b.tot ? 2 : 1]++;
      }
      return { o, n, w };
    })
    .filter((x) => x.n);
  return `<section><h1>${esc(p.n)}</h1>${pick}<div class="sum"><div><strong>${t.v.avg == null ? '–' : f1(t.v.avg)}</strong>score brut moyen</div><div><strong>${fu.length ? Math.min(...fu.map((x) => x.tot)) : '–'}</strong>meilleur score</div><div><strong>${mine.length}</strong>${mine.length > 1 ? 'parties' : 'partie'}</div></div>
${ev != null ? `<p>Dernière partie complète : ${Math.abs(ev) < 0.5 ? 'au niveau de ses précédentes' : f1(Math.abs(ev)) + ' coups de ' + (ev < 0 ? 'moins' : 'plus') + " que sa moyenne d'avant, " + (ev < 0 ? 'en progrès' : 'en baisse')}.</p>` : ''}
${good.length ? `<p><b>Points forts :</b> ${low(good)}.</p>` : ''}${weak.length ? `<p><b>À travailler :</b> ${low(weak)}.</p>` : ''}</section>
<section><h2>Ses statistiques</h2><table><thead><tr><th>Statistique</th><th>${esc(p.n)}</th><th>Équipe</th></tr></thead><tbody>${ST.map(
    ([k, l, f]) => {
      const m = mean(k);
      return `<tr><td>${l}</td><td><b>${t.v[k] == null ? '–' : f(t.v[k])}</b></td><td>${m == null ? '–' : f(m)}</td></tr>`;
    },
  ).join('')}${[3, 4, 5]
    .filter((k) => t.by[k])
    .map((k) => {
      const q = L.filter((x) => x.by[k]).map((x) => x.by[k][1] / x.by[k][0]);
      return `<tr><td>Moyenne sur les par ${k}</td><td><b>${f1(t.by[k][1] / t.by[k][0])}</b></td><td>${f1(q.reduce((a, b) => a + b, 0) / q.length)}</td></tr>`;
    })
    .join('')}</tbody></table></section>
<div class="two"><section style="align-content:start"><h3>Répartition des ${t.n} trous</h3><div class="bars">${t.dist.map((v, i) => `<div class="r" title="${dn[i]} : ${v} trous"><span>${dn[i]}</span><i style="width:${(v / dm) * 100}%"></i><em>${v}</em></div>`).join('')}</div></section>
<section style="align-content:start"><h3>Score brut, partie après partie</h3>${fu.length > 1 ? '<svg id="line" role="img" aria-label="Évolution du score brut"></svg><small id="tip">Plus bas, c\'est mieux.</small>' : '<p class="mut">Il faut deux parties complètes pour voir l\'évolution.</p>'}</section></div>
${face.length ? `<section><h2>Contre les autres</h2><table><thead><tr><th>Adversaire</th><th>Parties</th><th>Gagnées</th><th>Nulles</th><th>Perdues</th></tr></thead><tbody>${face.map((x) => `<tr><td><b>${esc(x.o.n)}</b></td><td>${x.n}</td>${x.w.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><small>Au total des coups, quand les deux cartes sont complètes.</small></section>` : ''}
<section><h2>Ses parties</h2><ol class="list">${mine
    .map((r) => {
      const q = stats([card(r.id, p.id)]);
      return `<li><button data-a="match" data-v="${esc(r.id)}"><b>${esc(fd(r.d))}</b><em>${q.n ? q.tot : '–'}</em><small>${opp(r, p.id) ? 'Avec ' + opp(r, p.id) : 'Seul'}</small><small>${q.n === 18 ? sg(q.diff) : q.n + '/18 trous'}</small></button></li>`;
    })
    .join('')}</ol></section>`;
}

export function form() {
  const e = S.ed !== 'new' && round(S.ed),
    g = S.g || [];
  S.np ??= [...FB];
  return `<section><h1>${e ? 'Modifier la partie' : 'Nouvelle partie'}</h1><label for="nd">Date de la partie<input id="nd" type="date" data-i="nd" value="${esc(S.nd || e?.d || day())}"></label>
<h3 id="lg">Qui joue ?</h3><div class="chips" role="group" aria-labelledby="lg">${cur()
    .players.filter((p) => !p.off || g.includes(p.id))
    .sort((a, b) => a.o - b.o)
    .map(
      (p) =>
        `<button id="g-${esc(p.id)}" data-a="pickp" data-v="${esc(p.id)}" aria-pressed="${g.includes(p.id)}">${esc(p.n)}</button>`,
    )
    .join(
      '',
    )}</div><small>${g.length} ${g.length > 1 ? 'joueurs choisis' : 'joueur choisi'}. En général trois, mais deux ou quatre marchent aussi.</small>
${
  e
    ? ''
    : `<label for="nc">Parcours<select id="nc" data-c="nc">${opts(
        [
          ['fb', FN + ' (par 72)'],
          ['x', 'Autre parcours'],
        ],
        S.nc || 'fb',
      )}</select></label>${
        S.nc === 'x'
          ? `<label for="cn">Nom du parcours<input id="cn" data-i="cn" maxlength="50" value="${esc(S.cn || '')}"></label><h3>Par de chaque trou</h3><div class="pars">${H.map(
              (k) =>
                `<label for="np-${k}">Trou ${k}<select id="np-${k}" data-c="np" data-k="${k}">${opts(
                  [
                    [3, 3],
                    [4, 4],
                    [5, 5],
                    [6, 6],
                  ],
                  S.np[k - 1],
                )}</select></label>`,
            ).join('')}</div>`
          : ''
      }`
}
<div class="row"><button id="mk" class="go" data-a="mk">${e ? 'Enregistrer' : 'Créer la partie'}</button><button data-a="cancel">Annuler</button></div><p id="msg" role="status"></p></section>`;
}
export function vParties() {
  if (!team().length)
    return empty("Commençons par l'équipe", 'Ajoutez les noms des joueurs, puis créez une partie.', 'equipe');
  if (S.ed && !S.demo) return form();
  const r = round(S.match);
  if (r) return vMatch(r);
  const R = rounds();
  return `<section><h1>Parties</h1><div><button class="go" data-a="new">Nouvelle partie</button></div><p id="msg" role="status">${esc(S.note)}</p>${
    R.length
      ? `<ol class="list">${R.map((r) => {
          const q = res(r);
          return `<li><button data-a="match" data-v="${esc(r.id)}"><b>${q.title}</b><em>${q.end ? q.win[0].t.tot : ''}</em><small>${esc(fd(r.d) + ', ' + r.c)}</small><small>${q.end ? 'coups' : q.L.some((x) => x.t.n) ? 'En cours' : r.d > day() ? 'À venir' : 'À remplir'}</small></button></li>`;
        }).join('')}</ol>`
      : '<p>Aucune partie. Choisissez la date et les joueurs pour commencer.</p>'
  }</section>`;
}
export function vMatch(r) {
  const q = res(r),
    L = q.L,
    can = L.some((x) => !x.p.off),
    row = (l, f) => `<tr><td>${l}</td>${L.map((x) => `<td><b>${f(x)}</b></td>`).join('')}</tr>`,
    sub = (l, a, b) =>
      `<tr class="t"><td>${l}</td><td>${r.pars.slice(a - 1, b).reduce((x, y) => x + y, 0)}</td>${L.map((x) => `<td>${H.slice(a - 1, b).reduce((s, k) => s + (x.c.h[k]?.s || 0), 0) || '–'}</td>`).join('')}</tr>`;
  const tr = (k) => {
    const v = L.map((x) => x.c.h[k]?.s),
      m = Math.min(...v.map((x) => x || 99)),
      one = L.length > 1 && v.every(Boolean) && v.filter((x) => x === m).length === 1;
    return `<tr><td><b>${k}</b></td><td>${r.pars[k - 1]}</td>${v.map((x) => `<td class="${one && x === m ? 'w' : ''}">${mark(x, r.pars[k - 1])}</td>`).join('')}</tr>`;
  };
  const names = L.map((x) => `<th>${esc(x.p.n)}</th>`).join('');
  return `<section><div><button data-a="back">Toutes les parties</button></div><h1>${q.title}</h1><p>${esc(fd(r.d) + ' ' + r.d.slice(0, 4) + ', ' + r.c)}, par ${r.pars.reduce((a, b) => a + b, 0)}. ${q.end ? '' : "Le gagnant s'affichera quand toutes les cartes seront complètes."}</p>
<div class="vs">${L.map((x) => `<div><b>${esc(x.p.n)}</b><strong>${x.t.n ? x.t.tot : '–'}</strong><span>${x.t.n ? sg(x.t.diff) : 'carte vide'}${x.t.n && x.t.n < 18 ? ', ' + x.t.n + '/18' : ''}</span></div>`).join('')}</div>${can ? `<div><button class="go" data-a="fill" data-v="${esc(r.id)}">Remplir une carte</button></div>` : ''}</section>
<section><h2>Trou par trou</h2><div class="scroll"><table class="duel"><thead><tr><th>Trou</th><th>Par</th>${names}</tr></thead><tbody>${H.slice(0, 9).map(tr).join('')}${sub('Aller', 1, 9)}${H.slice(9).map(tr).join('')}${sub('Retour', 10, 18)}${sub('Total', 1, 18)}</tbody></table></div><small>Case colorée : trou gagné seul. Rond rouge : sous le par. Carré : au-dessus.</small></section>
<section><h2>Les stats de la partie</h2><div class="scroll"><table><thead><tr><th>Statistique</th>${names}</tr></thead><tbody>${row('Trous gagnés', (x) => x.w)}${ST.slice(
    1,
  )
    .map(([k, l, f]) =>
      k === 'putt'
        ? row('Putts', (x) => (x.t.pa ? x.t.pt : '–'))
        : row(l, (x) => (x.t.v[k] == null ? '–' : f(x.t.v[k]))),
    )
    .join(
      '',
    )}${row('Birdies ou mieux', (x) => x.t.dist[0] + x.t.dist[1])}${row('Pars', (x) => x.t.dist[2])}${row('Bogeys', (x) => x.t.dist[3])}${row('Doubles ou plus', (x) => x.t.dist[4])}</tbody></table></div></section>
${S.demo ? '' : `<section><div class="row"><button data-a="ed" data-v="${esc(r.id)}">Modifier la date ou les joueurs</button><button id="del" data-a="del" data-v="${esc(r.id)}">${S.arm === r.id ? 'Confirmer : tout effacer' : 'Supprimer la partie'}</button></div><p id="msg" role="status"></p></section>`}`;
}

export function vParcours() {
  const K = Object.keys(TEES),
    sum = (t, a, b) =>
      H.slice(a - 1, b)
        .reduce((x, k) => x + mt(t, k), 0)
        .toLocaleString('fr-FR'),
    t = tee();
  const tr = (k) =>
      `<tr><td><b>${k}</b></td><td>${FB[k - 1]}</td>${K.map((x) => `<td class="${x === t ? 'on' : ''}">${mt(x, k)}</td>`).join('')}</tr>`,
    tt = (l, a, b) =>
      `<tr><td><b>${l}</b></td><td><b>${FB.slice(a - 1, b).reduce((x, y) => x + y, 0)}</b></td>${K.map((x) => `<td class="${x === t ? 'on' : ''}"><b>${sum(x, a, b)}</b></td>`).join('')}</tr>`;
  return `<section><h1>${FN}</h1><p>18 trous, par 72. Longueurs en mètres depuis chaque départ.</p><label for="tee">Mon départ<select id="tee" data-c="tee">${opts(
    K.map((k) => [k, TEES[k][0] + ', ' + sum(k, 1, 18) + ' m']),
    t,
  )}</select></label><small>La longueur de ce départ s'affiche pendant la saisie.</small></section>
<section><div class="scroll"><table class="course"><thead><tr><th>Trou</th><th>Par</th>${K.map((k) => `<th class="${k === t ? 'on' : ''}"><span class="dot" style="background:${TEES[k][1]}"></span><br>${TEES[k][0]}</th>`).join('')}</tr></thead><tbody>${H.slice(0, 9).map(tr).join('')}${tt('Aller', 1, 9)}${H.slice(9).map(tr).join('')}${tt('Retour', 10, 18)}${tt('Total', 1, 18)}</tbody></table></div><small>Source : carte publiée par <a href="https://www.golfpass.com/courses/24376-fontainebleau-golf-club/scorecard-and-layout">GolfPass</a>, convertie de yards en mètres. À vérifier avec la carte papier du club.</small></section>`;
}

export function line() {
  const s = $('line');
  if (!s) return;
  const t = stats(of(S.focus).map((r) => card(r.id, S.focus))).full,
    W = s.clientWidth,
    h = 210;
  if (!W || t.length < 2) return;
  const v = t.map((x) => x.tot),
    lo = Math.min(...v) - 2,
    hi = Math.max(...v) + 2,
    x = (i) => 30 + (i * (W - 60)) / (t.length - 1),
    y = (q) => 34 + ((hi - q) / (hi - lo)) * (h - 78);
  s.setAttribute('viewBox', `0 0 ${W} ${h}`);
  const show = t.map((_, i) => i === 0 || i === t.length - 1 || t.length <= 5);
  s.innerHTML =
    `<line x1="10" x2="${W - 10}" y1="${h - 34}" y2="${h - 34}" stroke="var(--line)"/><path d="M${t.map((_, i) => x(i) + ' ' + y(v[i])).join('L')}" fill="none" stroke="var(--fair)" stroke-width="2.5"/>` +
    t
      .map(
        (q, i) =>
          `<g data-t="${i}"><rect x="${x(i) - 24}" y="0" width="48" height="${h}" fill="transparent"/><circle cx="${x(i)}" cy="${y(v[i])}" r="6" fill="var(--fair)" stroke="var(--bg)" stroke-width="2"/>${show[i] ? `<text x="${x(i)}" y="${y(v[i]) - 14}" text-anchor="middle" fill="var(--ink)" font-weight="800" font-size="16">${v[i]}</text><text x="${x(i)}" y="${h - 12}" text-anchor="middle" fill="var(--mut)" font-size="13">${q.r.d.slice(8)}/${q.r.d.slice(5, 7)}</text>` : ''}</g>`,
      )
      .join('');
  s.onpointerover = s.onclick = (e) => {
    const g = e.target.closest('g');
    if (g) {
      const q = t[g.dataset.t];
      $('tip').textContent = rName(q.r) + ' : ' + q.tot + ' coups (' + sg(q.diff) + ')';
    }
  };
}

export function vTeam() {
  const P = D.players.filter((p) => !p.off).sort((a, b) => a.o - b.o),
    n = Math.max(10, P.length);
  S.names ??= {};
  return `<section><h1>${P.length ? "L'équipe" : 'Créez votre équipe'}</h1><p>Un nom par case. Effacer un nom retire le joueur de l'équipe, ses cartes restent gardées.</p><div class="names">${Array.from({ length: n }, (_, i) => `<label for="n-${i}">Joueur ${i + 1}<input id="n-${i}" data-i="n" data-k="${i}" maxlength="30" autocomplete="off" value="${esc(S.names[i] ?? P[i]?.n ?? '')}"></label>`).join('')}</div><div><button id="saveteam" class="go" data-a="team">Enregistrer l'équipe</button></div><p id="msg" role="status">${esc(S.note)}</p></section>
<div>${S.demo ? '' : '<button data-a="demo">Voir l\'exemple avec des joueurs fictifs</button>'}</div>`;
}

export function vLogin() {
  return `<section class="login"><h1>Connexion à l'équipe</h1><p>Entrez le code donné par l'organisateur. Ce téléphone s'en souviendra.</p><label for="code">Code de l'équipe<input id="code" type="password" autocomplete="current-password"></label><div class="row"><button id="login" class="go" data-a="login">Entrer</button><button data-a="demo">Voir l'exemple</button></div><p id="msg" role="status">${esc(S.note)}</p></section>`;
}
