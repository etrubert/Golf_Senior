import { ECRANS } from './_cadre.js';
ECRANS["directeur-accueil"] = `
  <div role="group" style="display: flex; gap: 4px; background: #E4EBDB; border-radius: 24px; padding: 4px">
    <sc-for list="{{ periodes }}" as="t" hint-placeholder-count="2">
      <button aria-pressed="{{ t.on }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; flex: 1 1 0; min-height: 44px; border-radius: 22px; font-size: 15px; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
    </sc-for>
  </div>
  <sc-if value="{{ rienClasse }}"><div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px"><p style="margin: 0; font-size: 15px; line-height: 1.45; color: #52645A">{{ personneClasse }}</p></div></sc-if>
  <sc-if value="{{ classes }}">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
    <button onClick="{{ best.go }}" style="font-family: inherit; cursor: pointer; border: 0; text-align: left; background: #1D5430; color: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px">
      <span style="font-size: 15px; font-weight: 600">Le meilleur</span>
      <span style="display: flex; align-items: center; gap: 8px">
        <span aria-hidden="true" style="flex: 0 0 auto; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; background: {{ best.ab }}; color: {{ best.af }}">{{ best.i }}</span>
        <strong style="font-size: 18px">{{ best.n }}</strong>
      </span>
      <span style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px">
        <strong style="font-size: 38px; line-height: 1">{{ best.sc }}</strong>
        <span style="font-size: 16px">{{ best.d }}</span>
      </span>
      <span style="font-size: 14px; line-height: 1.4">{{ best.why }}</span>
    </button>
    <sc-if value="{{ plusieurs }}">
    <button onClick="{{ worst.go }}" style="font-family: inherit; cursor: pointer; border: 0; text-align: left; background: #FBE3A0; color: #14261A; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px">
      <span style="font-size: 15px; font-weight: 600">Le moins bon</span>
      <span style="display: flex; align-items: center; gap: 8px">
        <span aria-hidden="true" style="flex: 0 0 auto; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; background: {{ worst.ab }}; color: {{ worst.af }}">{{ worst.i }}</span>
        <strong style="font-size: 18px">{{ worst.n }}</strong>
      </span>
      <span style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px">
        <strong style="font-size: 38px; line-height: 1">{{ worst.sc }}</strong>
        <span style="font-size: 16px">{{ worst.d }}</span>
      </span>
      <span style="font-size: 14px; line-height: 1.4">{{ worst.why }}</span>
    </button>
    </sc-if>
  </div>
  </sc-if>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Score moyen</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ eq.avg }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">{{ eq.d }}</span>
    </div>
    <div style="background: #FFF6DF; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Greens</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ eq.gir }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">touchés</span>
    </div>
    <div style="background: #D3EAF8; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Putts</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ eq.putt }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">par partie</span>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; padding-bottom: 6px">
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
      <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Classement</h2>
      <sc-if value="{{ plusieurs }}"><button onClick="{{ tri }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 44px; border-radius: 22px; background: #DDEBB6; color: #1D5430; padding: 0 14px; font-size: 14px; font-weight: 600">{{ triL }}</button></sc-if>
    </div>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; margin-top: -6px">{{ regle }} Touchez un joueur pour sa fiche.</p>
    <div style="display: flex; flex-direction: column">
      <sc-for list="{{ rang }}" as="r" hint-placeholder-count="10">
        <button onClick="{{ r.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; border-top: 1px solid #DFE6D8; color: #14261A; text-align: left; display: flex; align-items: center; gap: 10px; min-height: 62px; padding: 6px 0">
          <strong style="width: 24px; font-size: 18px; text-align: center">{{ r.rk }}</strong>
          <span aria-hidden="true" style="flex: 0 0 auto; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; background: {{ r.ab }}; color: {{ r.af }}">{{ r.i }}</span>
          <span style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column">
            <strong style="font-size: 16px; font-weight: 600">{{ r.n }}</strong>
            <span style="font-size: 14px; color: #52645A">{{ r.sub }}</span>
          </span>
          <span style="text-align: right; display: flex; flex-direction: column">
            <strong style="font-size: 19px">{{ r.sc }}</strong>
            <span style="font-size: 14px; color: #52645A">{{ r.d }}</span>
          </span>
        </button>
      </sc-for>
    </div>
  </div>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
