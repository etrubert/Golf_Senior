/* Point d'entrée : navigation, boutons, enregistrement et synchronisation */
import './style.css';
import { FB, FN } from './parcours.js';
import { $, esc, day, uid, ls } from './outils.js';
import { S, D, pend, card, mem, round } from './etat.js';
import { X } from './exemple.js';
import { vSaisie, vClass, vCap, vTeam, vParties, vJoueurs, vParcours, vLogin, line } from './vues.js';
import * as base from './base.js';

let ready = false,
  ro = false,
  busy = false,
  connecting = false,
  timer,
  tick = 0;
const TABS = [
    ['saisie', 'Saisie'],
    ['parties', 'Parties'],
    ['classement', 'Classement'],
    ['joueurs', 'Joueurs'],
    ['capitaine', 'Capitaine'],
  ],
  TOP = [
    ['parcours', 'Parcours'],
    ['equipe', 'Équipe'],
  ];

const say = (m) => {
  const e = $('msg');
  if (e) e.textContent = m;
};

/* Enregistrement : d'abord sur le téléphone, puis dans Supabase */
function status() {
  const e = $('st');
  if (!e) return;
  const wait = Object.keys(pend).length;
  e.textContent = S.demo
    ? "Exemple : rien n'est enregistré."
    : ro
      ? "Lecture seule : ce compte n'a pas le droit de modifier l'équipe."
      : wait
        ? navigator.onLine === false || !ready
          ? 'Pas de connexion : gardé sur ce téléphone, envoi automatique au retour.'
          : 'Gardé sur ce téléphone, envoi en cours…'
        : 'Tout est enregistré.';
}
const later = (ms) => {
  clearTimeout(timer);
  timer = setTimeout(flush, ms);
};
const keep = () => ls.set('cache', D);

/* Met à jour les données affichées ; data absent = suppression */
function apply(kind, id, data) {
  if (kind === 'cards') {
    if (data) D.cards[id] = data;
    else delete D.cards[id];
  } else {
    D[kind] = D[kind].filter((x) => x.id !== id);
    if (data) D[kind].push({ ...data, id });
    if (kind === 'rounds' && !data)
      for (const c of Object.keys(D.cards)) if (c.startsWith(id + '~')) delete D.cards[c];
  }
  keep();
}

/* Droit refusé : soit la connexion a expiré, soit le compte n'est pas dans la table acces */
async function denied() {
  if ((await base.session()) === 'non') askLogin();
  else ro = true;
}

async function flush() {
  if (!ready || busy || ro) return;
  const id = Object.keys(pend)[0];
  if (!id) return status();
  busy = true;
  const sent = JSON.stringify(pend[id]);
  let wait = 50;
  try {
    await base.save('cards', id, JSON.parse(sent));
    if (JSON.stringify(pend[id]) === sent) {
      apply('cards', id, JSON.parse(sent));
      delete pend[id];
    }
  } catch (e) {
    if (e.code === base.DENIED) await denied();
    else if (e.code === base.GONE) {
      delete pend[id];
    } // la partie a été supprimée entre-temps
    else {
      wait = 10000;
      const c = pend[id];
      if (c) {
        delete pend[id];
        pend[id] = c;
      }
    }
  } // on réessaiera, après les autres
  busy = false;
  ls.set('pending', pend);
  status();
  if (ready && !ro && Object.keys(pend).length) later(wait);
}

function edit(n, fn) {
  const r = S.round,
    p = S.me,
    c = JSON.parse(JSON.stringify(card(r, p))),
    h = c.h[n] || {};
  fn(h);
  if (h.s) {
    if (h.p != null && h.p >= h.s) delete h.p;
  } else delete h.p;
  if (h.b === 1 && h.p > 1) delete h.b;
  if (Object.keys(h).length) c.h[n] = h;
  else delete c.h[n];
  c.t = Date.now();
  const id = r + '~' + p;
  if (S.demo) X.cards[id] = c;
  else {
    pend[id] = c;
    ls.set('pending', pend);
    later(600);
  }
}

async function put(kind, id, data) {
  if (!base.configured) {
    say("Reliez d'abord Supabase : les étapes sont dans LISEZMOI.md.");
    return false;
  }
  if (!ready) {
    say("Connexion impossible pour l'instant. Réessayez plus tard.");
    return false;
  }
  try {
    await (data ? base.save(kind, id, data) : base.remove(kind, id));
    apply(kind, id, data);
    return true;
  } catch (e) {
    if (e.code === base.DENIED) {
      await denied();
      say("Ce compte n'a pas le droit de modifier l'équipe.");
    } else say('Enregistrement impossible. Vérifiez le réseau puis réessayez.');
    return false;
  }
}

const VIEW = {
  saisie: vSaisie,
  classement: vClass,
  capitaine: vCap,
  equipe: vTeam,
  parties: vParties,
  joueurs: vJoueurs,
  parcours: vParcours,
};
const tab = () => (VIEW[location.hash.slice(1)] ? location.hash.slice(1) : 'saisie');
function render() {
  if (S.demo == null && !S.login) return nav();
  const f = document.activeElement?.id,
    op = document.querySelector('details')?.open;
  $('app').innerHTML = S.login && !S.demo ? vLogin() : VIEW[tab()]();
  nav();
  status();
  line();
  if (op && document.querySelector('details')) document.querySelector('details').open = true;
  if (f && $(f)) $(f).focus({ preventScroll: true });
  tick = 0;
}
function nav() {
  $('nav').innerHTML = TABS.map(
    ([k, l]) => `<a href="#${k}"${k === tab() ? ' aria-current="page"' : ''}>${l}</a>`,
  ).join('');
  $('top').innerHTML = TOP.map(
    ([k, l]) => `<a href="#${k}"${k === tab() ? ' aria-current="page"' : ''}>${l}</a>`,
  ).join('');
  const b = $('ban');
  b.hidden = !S.demo;
  if (S.demo)
    b.innerHTML = `<span><b>Exemple</b> avec des joueurs et des scores fictifs.${S.off ? ' ' + esc(S.off) : ''}</span>${S.login ? '<button data-a="real">Se connecter</button>' : D.players.some((p) => !p.off) ? '<button data-a="real">Revenir à mon équipe</button>' : tab() === 'equipe' ? '' : '<button data-a="tab" data-v="equipe">Créer mon équipe</button>'}`;
}
const editing = () =>
  /^(INPUT|SELECT)$/.test(document.activeElement?.tagName || '') && $('app').contains(document.activeElement);
const refresh = () => {
  if (editing()) {
    tick = 1;
    nav();
  } else render();
};
addEventListener('focusout', () =>
  setTimeout(() => {
    if (tick && !editing()) render();
  }, 150),
);
addEventListener('hashchange', () => {
  S.note = '';
  S.arm = '';
  render();
  scrollTo(0, 0);
});
const goTab = (k) => {
  if (tab() === k) render();
  else location.hash = k;
};
const reset = () => {
  S.match = S.ed = S.g = S.round = S.lb = S.open = S.focus = null;
  S.hole = 0;
  S.me = S.demo ? 'x0' : ls.get('me');
};

const ACT = {
  tab: (v) => goTab(v),
  mode: (v) => {
    S.mode = v;
    ls.set('mode', v);
  },
  go: (v) => {
    S.hole = +v;
  },
  s: (v) =>
    edit(S.hole, (h) => {
      const k = v === 'plus' ? Math.max(12, Math.min(30, (h.s || 0) + 1)) : +v;
      if (h.s === k) delete h.s;
      else h.s = k;
    }),
  p: (v) =>
    edit(S.hole, (h) => {
      const k = v === 'plus' ? Math.min(h.s - 1, Math.max(5, (h.p || 0) + 1)) : +v;
      if (h.p === k && v !== 'plus') delete h.p;
      else h.p = k;
    }),
  f: (v) =>
    edit(S.hole, (h) => {
      if (h.f === +v) delete h.f;
      else h.f = +v;
    }),
  b: (v) =>
    edit(S.hole, (h) => {
      if (+v) h.b = +v;
      else delete h.b;
    }),
  open: (v) => {
    S.open = S.open === v ? null : v;
  },
  focus: (v) => {
    S.focus = v;
    goTab('joueurs');
    scrollTo(0, 0);
    return 1;
  },
  match: (v) => {
    S.match = v;
    S.ed = null;
    S.note = S.arm = '';
    goTab('parties');
    scrollTo(0, 0);
    return 1;
  },
  back: () => {
    S.match = null;
    S.arm = '';
  },
  new: () => {
    S.nd = '';
    if (S.demo) {
      goTab('equipe');
      return 1;
    }
    S.ed = 'new';
    S.g = S.me ? [S.me] : [];
    goTab('parties');
    scrollTo(0, 0);
    return 1;
  },
  ed: (v) => {
    S.ed = v;
    S.nd = '';
    S.g = mem(round(v)).map((p) => p.id);
    scrollTo(0, 0);
  },
  cancel: () => {
    S.ed = null;
  },
  pickp: (v) => {
    S.g = S.g.includes(v) ? S.g.filter((x) => x !== v) : [...S.g, v];
  },
  fill: (v) => {
    S.round = v;
    S.hole = 0;
    if (!mem(round(v)).some((p) => p.id === S.me)) S.me = null;
    goTab('saisie');
    scrollTo(0, 0);
    return 1;
  },
  demo: () => {
    S.demo = true;
    S.auto = false;
    reset();
    goTab('saisie');
    return 1;
  },
  real: () => {
    S.demo = S.login && !D.players.length ? null : false;
    S.auto = false;
    reset();
  },
  login,
  async team() {
    const P = D.players.filter((p) => !p.off).sort((a, b) => a.o - b.o),
      n = Math.max(10, P.length),
      jobs = [];
    for (let i = 0; i < n; i++) {
      const v = (S.names[i] ?? P[i]?.n ?? '').trim(),
        o = P[i];
      if (o && !v) jobs.push([o.id, { n: o.n, o: o.o, off: true }]);
      else if (o && v !== o.n) jobs.push([o.id, { n: v, o: o.o }]);
      else if (!o && v) {
        const old = D.players.find((p) => p.off && p.n.toLowerCase() === v.toLowerCase());
        jobs.push([old?.id || uid(), { n: v, o: i }]);
      }
    }
    if (!jobs.length) {
      say('Aucun changement à enregistrer.');
      return 1;
    }
    $('saveteam').disabled = true;
    for (const [id, d] of jobs)
      if (!(await put('players', id, d))) {
        $('saveteam').disabled = false;
        return 1;
      }
    const was = S.demo;
    S.demo = S.auto = false;
    S.names = {};
    if (was) reset();
    S.note = 'Équipe enregistrée.';
    if (!D.rounds.length) {
      S.ed = 'new';
      S.g = [];
      goTab('parties');
      return 1;
    }
  },
  async mk() {
    const e = S.ed !== 'new' && round(S.ed),
      x = S.nc === 'x',
      c = x ? (S.cn || '').trim() : FN;
    if (S.g.length < 2) {
      say('Choisissez au moins deux joueurs.');
      return 1;
    }
    if (!e && !c) {
      say('Donnez un nom au parcours.');
      return 1;
    }
    const id = e ? e.id : uid(),
      d = S.nd || e?.d || day(),
      { id: _, ...old } = e || {};
    $('mk').disabled = true;
    if (
      !(await put(
        'rounds',
        id,
        e ? { ...old, d, g: [...S.g] } : { d, c, pars: x ? [...S.np] : FB, g: [...S.g], t: Date.now() },
      ))
    ) {
      $('mk').disabled = false;
      return 1;
    }
    S.ed = null;
    S.match = S.round = id;
    S.hole = 0;
    S.nd = '';
    scrollTo(0, 0);
  },
  async del(v) {
    if (S.arm !== v) {
      S.arm = v;
      return;
    }
    S.arm = '';
    if (!(await put('rounds', v))) return 1;
    for (const id of Object.keys(pend)) if (id.startsWith(v + '~')) delete pend[id];
    ls.set('pending', pend);
    S.match = null;
    S.note = 'Partie supprimée.';
  },
};
addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (await ACT[a](b.dataset.v)) return;
  render();
  if (a === 'go' && /^(prev|next)$/.test(b.id))
    document.querySelector('.hole')?.scrollIntoView({ block: 'start' });
});
const num = (v) => (v === '' ? null : +v),
  setk = (h, k, v) => {
    if (v == null) delete h[k];
    else h[k] = v;
  };
addEventListener('change', (e) => {
  const t = e.target,
    c = t.dataset.c,
    v = t.value;
  if (!c) return;
  if (/^g[spfb]$/.test(c)) edit(+t.dataset.k, (h) => setk(h, c[1], num(v)));
  else if (c === 'np') S.np[t.dataset.k - 1] = +v;
  else {
    S[c] = v || null;
    if (c === 'me' && !S.demo && v) ls.set('me', v);
    if (c === 'me' || c === 'round') S.hole = 0;
    if (c === 'lb') S.open = null;
    if (c === 'tee') ls.set('tee', v);
  }
  render();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'code') $('login').click();
});
addEventListener('input', (e) => {
  const t = e.target,
    k = t.dataset.i;
  if (k === 'n') S.names[t.dataset.k] = t.value;
  else if (k) S[k] = t.value;
});
const ro1 = new ResizeObserver(() => line());
ro1.observe($('app'));

/* Démarrage et connexion */
const hasTeam = () => D.players.some((p) => !p.off);
function example(why) {
  if (S.demo == null || S.auto) {
    S.demo = S.auto = true;
    S.off = why;
    S.me = 'x0';
  }
  refresh();
}
function askLogin() {
  ready = false;
  S.login = true;
  if (S.auto) {
    S.demo = null;
    S.auto = false;
  }
  render();
}

async function login() {
  const code = $('code').value;
  if (!code) {
    say("Entrez le code de l'équipe.");
    return 1;
  }
  $('login').disabled = true;
  const e = await base.signIn(code);
  if (e) {
    $('login').disabled = false;
    say(
      e === 'code' ? "Ce code n'est pas le bon." : 'Connexion impossible. Vérifiez le réseau puis réessayez.',
    );
    return 1;
  }
  S.login = false;
  S.note = '';
  ro = false;
  render();
  connect();
  return 1;
}

/* Relit tout : au démarrage, au retour du réseau et quand on revient sur l'app */
async function load() {
  Object.assign(D, await base.loadAll());
  keep();
  if (hasTeam()) {
    if (S.demo == null || S.auto) {
      S.demo = S.auto = false;
      S.off = '';
      reset();
    }
  } else example('');
  refresh();
}

async function connect() {
  if (connecting || !base.configured) return;
  connecting = true;
  try {
    const s = await base.session();
    if (s === 'non') askLogin();
    else if (s === 'reseau') throw new Error('reseau');
    else {
      await load();
      ready = true;
      later(50);
      base.listen(
        (kind, id, data) => {
          apply(kind, id, data);
          refresh();
        },
        () => load().catch(() => {}),
      );
    }
  } catch (e) {
    if (e.code === base.DENIED) {
      ro = true;
      example("Ce compte n'a pas accès à l'équipe : voir LISEZMOI.md.");
    } else {
      if (!hasTeam()) example('Supabase ne répond pas : vérifiez le réseau.');
      setTimeout(connect, 15000);
    }
  }
  connecting = false;
  status();
}

const wake = () => {
  if (S.login || !base.configured) return;
  if (ready) {
    load().catch(() => {});
    later(100);
  } else connect();
};
addEventListener('online', wake);
addEventListener('offline', status);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
});

Object.assign(S, { mode: ls.get('mode') || 'trou', me: ls.get('me'), tee: ls.get('tee') });
if (base.configured) {
  Object.assign(D, ls.get('cache') || {});
  if (hasTeam()) S.demo = false;
  render();
  connect();
} else {
  render();
  example("Supabase n'est pas encore relié : voir LISEZMOI.md.");
}

if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {});
