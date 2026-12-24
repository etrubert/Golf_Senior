/* Le club : la dernière partie de chacun et le classement, vus par un joueur */
import { ECRANS } from './_cadre.js';
import { CARTE } from './_direct.js';
ECRANS["joueur-club"] = `
  <div style="background: #1D5430; color: #fff; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; align-items: center; gap: 14px">
      <span aria-hidden="true" style="flex: 0 0 auto; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700; background: {{ cl.defi.ab }}; color: {{ cl.defi.af }}">{{ cl.defi.i }}</span>
      <div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 4px">
        <h2 style="margin: 0; font-size: 21px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere">{{ cl.defi.t }}</h2>
        <span style="font-size: 15px; line-height: 1.4">{{ cl.defi.d }}</span>
      </div>
    </div>
    <button onClick="{{ cl.defi.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 52px; border-radius: 26px; background: #FBE3A0; color: #14261A; font-size: 17px; font-weight: 700; padding: 6px 16px">{{ cl.defi.b }}</button>
  </div>
  <div role="group" aria-label="Affichage" style="display: flex; gap: 4px; background: #E4EBDB; border-radius: 26px; padding: 4px">
    <sc-for list="{{ cl.vues }}" as="t" hint-placeholder-count="2">
      <button aria-pressed="{{ t.on }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; flex: 1 1 0; min-width: 0; padding: 0 4px; min-height: 44px; border-radius: 22px; font-size: 15px; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
    </sc-for>
  </div>
  <sc-if value="{{ cl.surParties }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px 16px 6px; display: flex; flex-direction: column; gap: 8px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">La dernière partie de chacun</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">{{ cl.compare }}</p>
    <div style="display: flex; flex-direction: column">
      <sc-for list="{{ cl.parties }}" as="r" hint-placeholder-count="9">
        <button disabled="{{ r.vide }}" aria-expanded="{{ r.ouvert }}" onClick="{{ r.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; border-top: 1px solid #DFE6D8; color: #14261A; text-align: left; display: flex; align-items: center; gap: 12px; min-height: 62px; padding: 10px 0">
          <span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; background: {{ r.ab }}; color: {{ r.af }}">{{ r.i }}</span>
          <span style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 1px">
            <span style="display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px"><strong style="font-size: 16px; font-weight: 600">{{ r.n }}</strong><sc-if value="{{ r.record }}"><span style="background: #FBE3A0; border-radius: 10px; padding: 2px 8px; font-size: 12px; font-weight: 600">Son record</span></sc-if></span>
            <span style="font-size: 14px; color: #52645A">{{ r.res }}</span>
            <span style="font-size: 14px; font-weight: 600; color: {{ r.fg }}">{{ r.duel }}</span>
          </span>
          <span style="flex: 0 0 auto; text-align: right; display: flex; flex-direction: column">
            <strong style="font-size: 24px; line-height: 1.15">{{ r.sc }}</strong>
            <span style="font-size: 13px; color: #52645A">{{ r.d }}</span>
            <span style="font-size: 13px; color: #52645A">{{ r.j }}</span>
          </span>
        </button>
        <sc-if value="{{ r.ouvert }}"><div style="margin: 0 -8px; padding: 4px 0 16px; display: flex; flex-direction: column; gap: 12px">${CARTE}</div></sc-if>
      </sc-for>
    </div>
  </div>
  </sc-if>
  <sc-if value="{{ cl.surRang }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px 16px 6px; display: flex; flex-direction: column; gap: 8px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Classement</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Le plus régulier est devant : écart moyen au par, plus la variation d'une partie à l'autre.</p>
    <div style="display: flex; flex-direction: column">
      <sc-for list="{{ cl.rang }}" as="r" hint-placeholder-count="10">
        <div style="border-top: 1px solid #DFE6D8; display: flex; align-items: center; gap: 10px; min-height: 62px; padding: 6px 8px; margin: 0 -8px; box-sizing: border-box; background: {{ r.bg }}">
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
        </div>
      </sc-for>
    </div>
  </div>
  </sc-if>
  <p style="margin: 0; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
