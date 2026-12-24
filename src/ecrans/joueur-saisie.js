import { ECRANS } from './_cadre.js';
ECRANS["joueur-saisie"] = `
  <div style="position: relative; height: 172px; border-radius: 20px; overflow: hidden; background: #1D5430; color: #fff; flex: 0 0 auto">
    <svg class="decor decor-droite" viewBox="0 0 358 172" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="358" height="172" fill="#1D5430"/>
      <g transform="translate(208 92) scale(0.6)" opacity="1">
        <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
        <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
        <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
        <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
        <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
        <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
      </g>
      <path d="M0 128Q150 66 358 96V172H0Z" fill="#4C9150"/>
      <g transform="translate(336 104) scale(0.9)" opacity="1">
        <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
        <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
        <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
        <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
        <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
        <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
      </g>
      <path d="M70 172Q200 104 358 126V172Z" fill="#A9CF72"/>
      <path d="M196 140q18-14 40-6q18 4 14 12q-28 8-50 2q-8-3-4-8Z" fill="#F3DFA9"/>
      <ellipse cx="290" cy="142" rx="12.100000000000001" ry="3.8500000000000005" fill="#17452a"/>
      <rect x="288.35" y="50" width="3.3000000000000003" height="92" rx="1.5" fill="#fff"/>
      <path d="M291.65 50Q309.8 52.2 327.4 62.1Q309.8 69.8 291.65 74.2Z" fill="#D8392B"/>
      <circle cx="262" cy="146" r="5" fill="#fff"/>
    </svg>
    <div style="position: absolute; left: 18px; top: 16px; display: flex; flex-direction: column">
      <h2 style="margin: 0; font-size: 36px; line-height: 1.1; font-weight: 800">Trou {{ trou.k }}</h2>
      <span style="font-size: 17px">Par {{ trou.par }}, {{ trou.m }} m</span>
    </div>
    <strong style="position: absolute; left: 18px; bottom: 14px; font-size: 17px; background: #fff; color: #1D5430; border-radius: 16px; padding: 5px 12px">{{ trou.nom }}</strong>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h3 style="margin: 0; font-size: 17px">Nombre de coups</h3>
    <div role="group" style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ coups }}" as="t" hint-placeholder-count="5">
        <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
      </sc-for>
    </div>
    <sc-if value="{{ trou.fw }}" hint-placeholder-val="{{ true }}">
      <h3 style="margin: 0; font-size: 17px">Fairway au départ</h3>
      <div role="group" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <sc-for list="{{ fair }}" as="t" hint-placeholder-count="2">
          <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
        </sc-for>
      </div>
    </sc-if>
    <div style="display: flex; flex-direction: column; gap: 3px">
      <h3 style="margin: 0; font-size: 17px">Green en régulation</h3>
      <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">{{ aide.gir }}</p>
    </div>
    <div role="group" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ gir }}" as="t" hint-placeholder-count="2">
        <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
      </sc-for>
    </div>
    <h3 style="margin: 0; font-size: 17px">Putts</h3>
    <div role="group" style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ putts }}" as="t" hint-placeholder-count="5">
        <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
      </sc-for>
    </div>
    <div style="display: flex; flex-direction: column; gap: 3px">
      <h3 style="margin: 0; font-size: 17px">Bunker de green</h3>
      <sc-if value="{{ aide.sable }}" hint-placeholder-val="{{ false }}">
        <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">{{ aide.sable }}</p>
      </sc-if>
    </div>
    <div role="group" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ sable }}" as="t" hint-placeholder-count="3">
        <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
      </sc-for>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; flex-direction: row; justify-content: space-between; padding: 12px 16px">
    <sc-for list="{{ advTrou }}" as="a" hint-placeholder-count="2">
      <div style="flex: 1 1 0; min-width: 0; display: flex; align-items: center; gap: 10px">
        <span aria-hidden="true" style="flex: 0 0 auto; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; background: {{ a.ab }}; color: {{ a.af }}">{{ a.i }}</span>
        <div style="display: flex; flex-direction: column">
          <strong style="font-size: 15px; font-weight: 600">{{ a.n }}</strong>
          <span style="font-size: 14px; color: #52645A">{{ a.s }}</span>
        </div>
      </div>
    </sc-for>
  </div>
  <div style="display: grid; grid-template-columns: 1fr 1.6fr; gap: 8px">
    <button onClick="{{ prec }}" disabled="{{ trou.first }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; background: #fff; color: #1D5430; border: 2px solid #1D5430">Précédent</button>
    <button onClick="{{ suiv }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px">{{ suivL }}</button>
  </div>
  <div role="group" aria-label="Aller à un trou" style="display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px">
    <sc-for list="{{ bande }}" as="t" hint-placeholder-count="18">
      <button aria-label="{{ t.al }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; padding: 0; min-height: 50px; border-radius: 10px; background: {{ t.bg }}; border: 2px solid {{ t.bd }}; color: #14261A; display: flex; flex-direction: column; align-items: center; justify-content: center">
        <span style="font-size: 12px; color: #52645A">{{ t.k }}</span>
        <strong style="font-size: 16px; line-height: 1.1">{{ t.s }}</strong>
      </button>
    </sc-for>
  </div>
  <sc-if value="{{ pasFin }}" hint-placeholder-val="{{ true }}">
    <button onClick="{{ finir }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 50px; border-radius: 25px; background: none; border: 2px solid #1D5430; color: #1D5430; font-size: 16px; font-weight: 600">Finir la partie</button>
  </sc-if>
  <sc-if value="{{ live.confirme }}" hint-placeholder-val="{{ false }}">
    <div role="status" style="background: #FBE3A0; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <p style="margin: 0; font-size: 16px; line-height: 1.4">{{ live.reste }}</p>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <button onClick="{{ annuler }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; background: #fff; color: #1D5430; padding: 0 8px; font-size: 16px">Continuer</button>
        <button onClick="{{ finirVrai }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; padding: 0 8px; font-size: 16px">Finir quand même</button>
      </div>
    </div>
  </sc-if>
  <p role="status" style="margin: 0; font-size: 13px; line-height: 1.45; color: #52645A; text-align: center">{{ note }}</p>
`;
