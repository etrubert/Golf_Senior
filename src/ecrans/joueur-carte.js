import { ECRANS } from './_cadre.js';
import { DIRECT } from './_direct.js';
ECRANS["joueur-carte"] = `
${DIRECT}  <sc-if value="{{ live.suite }}" hint-placeholder-val="{{ false }}">
    <button onClick="{{ versSaisie }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; background: #fff; color: #1D5430; border: 2px solid #1D5430">Continuer la saisie</button>
  </sc-if>
  <button onClick="{{ finir }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px">Finir la partie</button>
  <sc-if value="{{ live.confirme }}" hint-placeholder-val="{{ false }}">
    <div role="status" style="background: #FBE3A0; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <p style="margin: 0; font-size: 16px; line-height: 1.4">{{ live.reste }}</p>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <button onClick="{{ annuler }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; background: #fff; color: #1D5430; padding: 0 8px; font-size: 16px">Continuer</button>
        <button onClick="{{ finirVrai }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; padding: 0 8px; font-size: 16px">Finir quand même</button>
      </div>
    </div>
  </sc-if>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
