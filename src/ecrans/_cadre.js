/* Le cadre commun : en-tête, zone qui défile, menu du bas.
   {{> nom}} insère le fichier du même nom. */
export const ECRANS = {};
ECRANS._cadre = `
  <div class="ecran" style="box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; background: #F3F6EE; color: #14261A; font-family: Lexend, system-ui, sans-serif; font-variant-numeric: tabular-nums">
    <div ref="{{ zone }}" style="flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none; display: flex; flex-direction: column">
      <sc-if value="{{ is.connexion }}" hint-placeholder-val="{{ true }}">{{> connexion}}</sc-if>
      <sc-if value="{{ is.depart }}" hint-placeholder-val="{{ false }}">{{> depart}}</sc-if>
      <sc-if value="{{ is.app }}" hint-placeholder-val="{{ false }}">
        <header class="entete">
          <svg class="decor" viewBox="0 0 390 148" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
            <rect width="390" height="148" fill="#1D5430"/>
            <g transform="translate(262 118) scale(0.62)" opacity="1">
              <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
              <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
              <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
              <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
              <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
              <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
            </g>
            <path d="M0 124Q110 84 220 110T390 92V148H0Z" fill="#4C9150"/>
            <g transform="translate(236 116) scale(0.42)" opacity="1">
              <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
              <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
              <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
              <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
              <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
              <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
            </g>
            <path d="M0 138Q150 104 390 124V148H0Z" fill="#A9CF72"/>
            <g transform="translate(268 130) scale(0.5)">
              <path d="M0 0Q-4 -20 14 -27Q36 -36 52 -22Q66 -14 62 0Z" fill="#C9C2B0"/>
              <path d="M14 -27Q36 -36 52 -22Q38 -20 30 -13Q18 -20 14 -27Z" fill="#E5DFCF"/>
              <path d="M30 -13L27 0" stroke="#A69E8A" stroke-width="2" fill="none"/>
            </g>
            <ellipse cx="322" cy="126" rx="8.8" ry="2.8000000000000003" fill="#17452a"/>
            <rect x="320.8" y="68" width="2.4000000000000004" height="58" rx="1.5" fill="#fff"/>
            <path d="M323.2 68Q336.4 69.6 349.2 76.8Q336.4 82.4 323.2 85.6Z" fill="#D8392B"/>
            <circle cx="304" cy="129" r="4" fill="#fff"/>
          </svg>
          <div class="entete-texte" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px">
            <div style="display: flex; flex-direction: column; gap: 2px">
              <h1 style="margin: 0; font-size: 27px; line-height: 1.2; font-weight: 700">{{ titre }}</h1>
              <span style="font-size: 15px">{{ sous }}</span>
            </div>
            <button onClick="{{ quitter }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 44px; border-radius: 22px; background: #fff; color: #1D5430; padding: 0 14px; font-size: 14px; font-weight: 600">Quitter</button>
          </div>
        </header>
        <main class="contenu" style="display: flex; flex-direction: column; gap: 14px">
          <sc-if value="{{ sortie }}"><div role="alert" style="background: #FBE3A0; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 8px"><p style="margin: 0; font-size: 16px; line-height: 1.4">Des scores ne sont pas encore envoyés. Ils partiront à votre prochaine connexion sur ce téléphone.</p><button onClick="{{ quitter }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; color: #1D5430; min-height: 44px; font-size: 16px; font-weight: 600">Quitter quand même</button><button onClick="{{ resterLa }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; color: #1D5430; min-height: 44px; font-size: 16px; font-weight: 600">Rester</button></div></sc-if>
          <sc-if value="{{ is.accueil }}" hint-placeholder-val="{{ false }}">{{> directeur-accueil}}</sc-if>
          <sc-if value="{{ is.stats }}" hint-placeholder-val="{{ false }}">{{> directeur-stats}}</sc-if>
          <sc-if value="{{ is.fiche }}" hint-placeholder-val="{{ false }}">{{> directeur-joueurs}}</sc-if>
          <sc-if value="{{ is.parties }}" hint-placeholder-val="{{ false }}">{{> directeur-parties}}</sc-if>
          <sc-if value="{{ is.joueur }}" hint-placeholder-val="{{ false }}">{{> joueur-accueil}}</sc-if>
          <sc-if value="{{ is.nouvelle }}" hint-placeholder-val="{{ false }}">{{> joueur-nouvelle-partie}}</sc-if>
          <sc-if value="{{ is.saisie }}" hint-placeholder-val="{{ false }}">{{> joueur-saisie}}</sc-if>
          <sc-if value="{{ is.carte }}" hint-placeholder-val="{{ false }}">{{> joueur-carte}}</sc-if>
          <sc-if value="{{ is.club }}" hint-placeholder-val="{{ false }}">{{> joueur-club}}</sc-if>
          <sc-if value="{{ is.fin }}" hint-placeholder-val="{{ false }}">{{> joueur-fin}}</sc-if>
          <sc-if value="{{ is.vide }}" hint-placeholder-val="{{ false }}">{{> joueur-vide}}</sc-if>
        </main>
      </sc-if>
    </div>
    <sc-if value="{{ notif.ok }}">
      <div class="notif" role="alert">
        <div style="display: flex; align-items: center; gap: 12px">
          <span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; background: {{ notif.ab }}; color: {{ notif.af }}">{{ notif.i }}</span>
          <span style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 2px">
            <strong style="font-size: 17px; line-height: 1.25; overflow-wrap: anywhere">{{ notif.t }}</strong>
            <span style="font-size: 14px; line-height: 1.35; color: #3B4C40">{{ notif.d }}</span>
          </span>
        </div>
        <div style="display: flex; gap: 8px">
          <button onClick="{{ notif.go }}" style="font-family: inherit; cursor: pointer; border: 0; flex: 2 1 0; min-width: 0; min-height: 48px; border-radius: 24px; background: #1D5430; color: #fff; font-size: 16px; font-weight: 600; padding: 4px 8px">{{ notif.b }}</button>
          <button onClick="{{ notif.fermer }}" style="font-family: inherit; cursor: pointer; border: 0; flex: 1 1 0; min-width: 0; min-height: 48px; border-radius: 24px; background: #fff; color: #1D5430; font-size: 16px; font-weight: 600; padding: 4px 8px">{{ notif.x }}</button>
        </div>
      </div>
    </sc-if>
    <sc-if value="{{ is.app }}" hint-placeholder-val="{{ false }}">
      <nav class="menu" aria-label="Menu">
        <sc-for list="{{ menu }}" as="t" hint-placeholder-count="4">
          <button aria-current="{{ t.cur }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; flex: 1 1 0; background: none; color: {{ t.fg }}; padding: 0; display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 13px; font-weight: 600"><span style="width: 52px; height: 30px; border-radius: 15px; background: {{ t.bg }}; display: flex; align-items: center; justify-content: center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{ t.ic }}"></path></svg></span>{{ t.l }}</button>
        </sc-for>
      </nav>
    </sc-if>
  </div>
`;
