ECRANS["joueur-nouvelle-partie"] = `
  <div class="carte-decor" style="position: relative; height: 252px; border-radius: 20px; overflow: hidden; flex: 0 0 auto; background: #C4E9F8">
    <svg class="decor" viewBox="0 0 358 252" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="358" height="252" fill="#C4E9F8"/>
      <path d="M0 108Q40 84 84 98Q130 72 180 96Q230 76 280 96Q320 82 358 98V252H0Z" fill="#9CCBA0"/>
      <g transform="translate(330 134) scale(0.8)" opacity="1">
        <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
        <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
        <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
        <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
        <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
        <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
      </g>
      <g transform="translate(24 136) scale(0.7)" opacity="1">
        <path d="M-3 0Q-1 -40 2 -74L6 -74Q4 -38 5 0Z" fill="#B9683A"/>
        <path d="M3 -52L-14 -64M4 -46L20 -58" stroke="#B9683A" stroke-width="3" fill="none"/>
        <ellipse cx="-16" cy="-68" rx="19" ry="9" fill="#2E6B3A"/>
        <ellipse cx="22" cy="-62" rx="18" ry="8" fill="#24592F"/>
        <ellipse cx="4" cy="-82" rx="27" ry="13" fill="#2E6B3A"/>
        <ellipse cx="0" cy="-88" rx="17" ry="7" fill="#4A8F4B"/>
      </g>
      <path d="M0 134Q120 104 220 122T358 116V252H0Z" fill="#5FA354"/>
      <ellipse cx="184" cy="130" rx="8.25" ry="2.625" fill="#17452a"/>
      <rect x="182.875" y="80" width="2.25" height="50" rx="1.5" fill="#fff"/>
      <path d="M185.125 80Q197.5 81.5 209.5 88.25Q197.5 93.5 185.125 96.5Z" fill="#D8392B"/>
      <path d="M0 168Q180 128 358 164V252H0Z" fill="#6FAE52"/>
    </svg>
    <div style="position: absolute; left: 16px; right: 16px; top: 14px; color: #1D5430">
      <h2 style="margin: 0; font-size: 20px; line-height: 1.25; font-weight: 700">Golf de Fontainebleau</h2>
      <p style="margin: 0; font-size: 15px; font-weight: 500">{{ formatPartie }}</p>
    </div>
    <div style="position: absolute; left: 6px; right: 6px; bottom: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr))">
      <sc-for list="{{ places }}" as="a" hint-placeholder-count="3">
        <div style="display: flex; flex-direction: column; align-items: center">
          <span aria-hidden="true" style="width: 62px; height: 62px; box-sizing: border-box; border-radius: 50%; border: 4px {{ a.st }} #fff; background: {{ a.ab }}; color: {{ a.af }}; display: flex; align-items: center; justify-content: center; font-size: 21px; font-weight: 700">{{ a.i }}</span>
          <svg viewBox="0 0 30 34" width="24" height="27" aria-hidden="true" style="display: block; margin-top: -4px">
            <path d="M2 2Q15 9 28 2Q25 11 18 13L15.5 34H14.5L12 13Q5 11 2 2Z" fill="#FBE3A0"/>
          </svg>
          <strong style="background: #fff; border-radius: 14px; padding: 4px 10px; font-size: 14px; font-weight: 600">{{ a.n }}</strong>
        </div>
      </sc-for>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Vos deux adversaires</h2>
    <label style="display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600">Chercher un joueur du club<input type="search" autocomplete="off" placeholder="Son prénom" value="{{ cherche }}" onChange="{{ setCherche }}" style="font-family: inherit; box-sizing: border-box; width: 100%; min-height: 52px; border: 1.5px solid #9FB0A3; border-radius: 14px; padding: 0 14px; font-size: 16px; background: #fff; color: #14261A"></label>
    <div style="display: flex; flex-direction: column">
      <sc-for list="{{ club }}" as="j" hint-placeholder-count="9">
        <button aria-pressed="{{ j.on }}" disabled="{{ j.off }}" onClick="{{ j.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; border-top: 1px solid #DFE6D8; color: #14261A; text-align: left; display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 6px 0">
          <span aria-hidden="true" style="flex: 0 0 auto; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; background: {{ j.ab }}; color: {{ j.af }}">{{ j.i }}</span>
          <span style="flex: 1 1 0; display: flex; flex-direction: column">
            <strong style="font-size: 16px; font-weight: 600">{{ j.n }}</strong>
            <span style="font-size: 14px; color: #52645A">{{ j.sub }}</span>
          </span>
          <span style="min-width: 86px; box-sizing: border-box; text-align: center; border-radius: 18px; padding: 8px 12px; font-size: 14px; font-weight: 600; background: {{ j.bg }}; color: {{ j.fg }}">{{ j.b }}</span>
        </button>
      </sc-for>
    </div>
    <sc-if value="{{ personne }}" hint-placeholder-val="{{ false }}">
      <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; font-size: 15px">Aucun joueur du club ne porte ce prénom.</p>
    </sc-if>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Nombre de trous</h2>
    <div role="group" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ trous }}" as="t" hint-placeholder-count="2">
        <button aria-pressed="{{ t.on }}" disabled="{{ t.off }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 14px; border: 2px solid {{ t.bd }}; font-size: {{ t.fs }}; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
      </sc-for>
    </div>
  </div>
  <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 15px">{{ advMsg }}</p>
  <button disabled="{{ pasPret }}" onClick="{{ commencer }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; background: {{ goBg }}; color: {{ goFg }}">Commencer la partie</button>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">Joueurs et scores fictifs, pour l'exemple.</p>
`;
