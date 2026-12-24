import { ECRANS } from './_cadre.js';
import { DIRECT } from './_direct.js';
ECRANS["directeur-parties"] = `
  <sc-if value="{{ aucunePartie }}"><div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px"><p style="margin: 0; font-size: 15px; line-height: 1.45; color: #52645A">Aucune partie pour l'instant. Elles apparaîtront dès qu'un joueur en démarrera une.</p></div></sc-if>
  <sc-if value="{{ plusieursDirects }}">
  <div role="group" aria-label="Parties en direct" style="display: flex; flex-direction: column; gap: 8px">
    <sc-for list="{{ directs }}" as="t" hint-placeholder-count="2">
      <button aria-pressed="{{ t.on }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 48px; border-radius: 18px; padding: 8px 14px; text-align: left; font-size: 15px; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
    </sc-for>
  </div>
  </sc-if>
  ${DIRECT}
  <div role="group" aria-label="Date" style="display: grid; grid-auto-flow: column; grid-auto-columns: minmax(calc(25% - 6px), 1fr); gap: 8px; overflow-x: auto; scrollbar-width: none; border-radius: 18px; flex: 0 0 auto">
    <sc-for list="{{ dates }}" as="t" hint-placeholder-count="4">
      <button aria-pressed="{{ t.on }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 62px; border-radius: 18px; background: {{ t.bg }}; color: {{ t.fg }}; display: flex; flex-direction: column; align-items: center; justify-content: center">
        <span style="font-size: 13px">{{ t.mois }}</span>
        <strong style="font-size: 20px">{{ t.l }}</strong>
      </button>
    </sc-for>
  </div>
  <sc-for list="{{ groupes }}" as="g" hint-placeholder-count="3">
    <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; gap: 4px; padding: 14px 16px 8px">
      <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25; font-size: 17px">{{ g.t }}</h2>
      <sc-for list="{{ g.m }}" as="r" hint-placeholder-count="3">
        <button aria-pressed="{{ r.on }}" onClick="{{ r.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: {{ r.bg }}; color: #14261A; text-align: left; border-radius: 12px; margin: 0 -8px; padding: 4px 8px; display: flex; align-items: center; gap: 10px; min-height: 48px">
          <span aria-hidden="true" style="flex: 0 0 auto; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; background: {{ r.ab }}; color: {{ r.af }}">{{ r.i }}</span>
          <span style="flex: 1 1 0; font-size: 16px; font-weight: {{ r.w }}">{{ r.n }}</span>
          <span style="font-size: 14px; color: #52645A">{{ r.d }}</span>
          <strong style="font-size: 19px; width: 34px; text-align: right">{{ r.sc }}</strong>
        </button>
      </sc-for>
    </div>
  </sc-for>
  <sc-if value="{{ carte.ok }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; padding: 16px 10px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Carte de {{ carte.n }}</h2>
    <sc-for list="{{ carte.q }}" as="q" hint-placeholder-count="2">
      <table class="sc" style="width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: clip; border-radius: 12px">
        <thead>
          <tr>
            <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 15%">Trou</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center">{{ c.k }}</th>
            </sc-for>
            <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%">{{ q.t }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" style="background: #DDEBB6; font-size: 13px; font-weight: 500; padding: 6px 0; text-align: center">Par</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="background: #DDEBB6; font-size: 14px; text-align: center">{{ c.par }}</td>
            </sc-for>
            <td style="background: #DDEBB6; font-size: 14px; text-align: center">{{ q.par }}</td>
          </tr>
          <tr>
            <th scope="row" style="font-size: 13px; font-weight: 600; text-align: center">Score</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="padding: 5px 0; text-align: center">
                <span style="display: inline-flex; box-sizing: border-box; width: 25px; aspect-ratio: 1; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; border: {{ c.bd }}; border-radius: {{ c.r }}">{{ c.s }}</span>
              </td>
            </sc-for>
            <td style="text-align: center; font-size: 15px; font-weight: 700">{{ q.s }}</td>
          </tr>
          <tr>
            <th scope="row" style="font-size: 13px; font-weight: 500; text-align: center">Putts</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="padding: 4px 0; text-align: center; font-size: 14px; color: #52645A">{{ c.p }}</td>
            </sc-for>
            <td style="text-align: center; font-size: 14px">{{ q.p }}</td>
          </tr>
        </tbody>
      </table>
    </sc-for>
    <div style="display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 13px; color: #52645A">
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border-radius: 50%; border: 2px solid #B92C21; box-sizing: border-box"></span>Birdie</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border: 1.5px solid #52645A; box-sizing: border-box"></span>Bogey</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border: 4px double #14261A; box-sizing: border-box"></span>Double ou plus</span>
    </div>
  </div>
  </sc-if>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
