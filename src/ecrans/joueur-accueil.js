import { ECRANS } from './_cadre.js';
ECRANS["joueur-accueil"] = `
  <div style="background: #1D5430; color: #fff; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; justify-content: space-between; align-items: flex-end">
      <div style="display: flex; flex-direction: column; gap: 4px">
        <span style="font-size: 15px">{{ moi.lastL }}</span>
        <strong style="font-size: 52px; line-height: 1">{{ moi.last }}</strong>
        <span style="font-size: 15px">{{ moi.lastD }}</span>
      </div>
      <span aria-hidden="true" style="flex: 0 0 auto; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; background: {{ moi.ab }}; color: {{ moi.af }}">{{ moi.i }}</span>
    </div>
  </div>
  <div style="background: #FBE3A0; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <div style="display: flex; flex-direction: column; gap: 2px">
      <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">{{ dep.t }}</h2>
      <p style="margin: 0; font-size: 15px; line-height: 1.4">{{ dep.d }}</p>
    </div>
    <button onClick="{{ dep.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; display: flex; align-items: center; justify-content: center; gap: 10px"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21V3l10 4-10 4M4 21h9"/></svg>{{ dep.b }}</button>
    <sc-if value="{{ dep.suppr }}"><button onClick="{{ dep.supprimer }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; color: #1D5430; min-height: 44px; font-size: 16px; font-weight: 600">{{ dep.supprL }}</button></sc-if>
    <sc-if value="{{ dep.autre }}"><button onClick="{{ demarrer }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; color: #1D5430; min-height: 44px; font-size: 16px; font-weight: 600">Démarrer une autre partie</button></sc-if>
    <sc-if value="{{ dep.fini }}" hint-placeholder-val="{{ false }}">
      <button onClick="{{ voirFin }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 48px; border-radius: 24px; background: #fff; color: #1D5430; font-size: 16px; font-weight: 600">Voir la partie résumée</button>
    </sc-if>
  </div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Votre rang</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ moi.rk }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">{{ moi.sur }}</span>
    </div>
    <div style="background: #FFF6DF; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Score moyen</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ moi.sc }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">{{ moi.d }}</span>
    </div>
    <div style="background: #D3EAF8; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Putts</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ moi.putt }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">par partie</span>
    </div>
  </div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 4px">
      <strong style="font-size: 15px">Points forts</strong>
      <span style="font-size: 14px; line-height: 1.4">{{ moi.good }}</span>
    </div>
    <div style="background: #FBE3A0; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 4px">
      <strong style="font-size: 15px">À travailler</strong>
      <span style="font-size: 14px; line-height: 1.4">{{ moi.weak }}</span>
    </div>
  </div>
  <sc-if value="{{ moi.aBarres }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Vos scores</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Barre basse, bon score.</p>
    <div style="display: flex; align-items: flex-end; gap: 14px; height: 150px; border-bottom: 1px solid #DFE6D8; padding: 0 8px">
      <sc-for list="{{ moi.bars }}" as="b" hint-placeholder-count="4">
        <div style="flex: 1 1 0; display: flex; flex-direction: column; align-items: center; gap: 4px">
          <strong style="font-size: 17px">{{ b.v }}</strong>
          <span style="font-size: 13px; color: #52645A">{{ b.d }}</span>
          <span style="display: block; width: 100%; height: {{ b.h }}px; border-radius: 8px 8px 0 0; background: {{ b.bg }}"></span>
        </div>
      </sc-for>
    </div>
    <div style="display: flex; gap: 14px; padding: 0 8px">
      <sc-for list="{{ moi.bars }}" as="b" hint-placeholder-count="4">
        <span style="flex: 1 1 0; text-align: center; font-size: 13px; color: #52645A">{{ b.j }}</span>
      </sc-for>
    </div>
  </div>
  </sc-if>
  <sc-if value="{{ moi.aTrous }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Vous face à l'équipe</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Plus la balle est près du drapeau, mieux c'est. Le trait vert : la moyenne de l'équipe.</p>
    <sc-for list="{{ moi.vs }}" as="s" hint-placeholder-count="6">
      <div style="display: flex; flex-direction: column; gap: 5px">
        <div style="display: flex; justify-content: space-between; gap: 8px; font-size: 15px">
          <span>{{ s.l }}</span>
          <span><strong>{{ s.v }}</strong> <span style="color: #52645A; font-size: 14px">équipe {{ s.m }}</span></span>
        </div>
        <span aria-hidden="true" style="position: relative; display: block; height: 22px; border-radius: 11px; background: #DDEBB6">
          <span style="position: absolute; top: 0; bottom: 0; left: {{ s.mp }}%; width: 2px; background: #37793F"></span>
          <span style="position: absolute; top: 3px; left: {{ s.p }}%; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; box-sizing: border-box; background: {{ s.ball }}; border: 2px solid {{ s.rim }}"></span>
          <svg viewBox="0 0 14 22" width="14" height="22" style="position: absolute; right: 5px; top: 0">
            <rect x="2" y="3" width="2" height="16" fill="#1D5430"/>
            <path d="M4 3L13 7L4 11Z" fill="#D8392B"/>
          </svg>
        </span>
      </div>
    </sc-for>
  </div>
  </sc-if>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
