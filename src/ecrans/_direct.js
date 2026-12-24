/* Le direct : les trois joueurs, trou par trou. Utilisé par « Ma carte » et par la fin de partie. */
/* La carte complète d'un joueur (score, putts, fairway, green, sable), aussi utilisée par « Le club » */
export const CARTE = `
    <sc-for list="{{ detail.q }}" as="q" hint-placeholder-count="2">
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
          <tr>
            <th scope="row" style="font-size: 12px; font-weight: 500; text-align: center">Fair.</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="padding: 4px 0; text-align: center; font-size: 14px; color: #52645A">{{ c.f }}</td>
            </sc-for>
            <td></td>
          </tr>
          <tr>
            <th scope="row" style="font-size: 12px; font-weight: 500; text-align: center">Green</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="padding: 4px 0; text-align: center; font-size: 14px; color: #52645A">{{ c.g }}</td>
            </sc-for>
            <td></td>
          </tr>
          <tr>
            <th scope="row" style="font-size: 12px; font-weight: 500; text-align: center">Sable</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="padding: 4px 0; text-align: center; font-size: 14px; color: #52645A">{{ c.b }}</td>
            </sc-for>
            <td></td>
          </tr>
        </tbody>
      </table>
    </sc-for>
    <div style="display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 13px; color: #52645A">
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border-radius: 50%; border: 2px solid #B92C21; box-sizing: border-box"></span>Birdie</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border: 1.5px solid #52645A; box-sizing: border-box"></span>Bogey</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 15px; height: 15px; border: 4px double #14261A; box-sizing: border-box"></span>Double ou plus</span>
      <span>✓ réussi, ✗ manqué, – sans objet</span>
    </div>
`;
export const DIRECT = `
  <sc-if value="{{ direct.ok }}">
  <div role="group" aria-label="Joueurs de la partie" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    <sc-for list="{{ direct.js }}" as="j" hint-placeholder-count="3">
      <button aria-pressed="{{ j.on }}" onClick="{{ j.go }}" style="font-family: inherit; cursor: pointer; border: 0; border-radius: 16px; padding: 12px 4px; display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; background: {{ j.bg }}; color: {{ j.fg }}">
        <strong style="font-size: 15px; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere">{{ j.n }}</strong>
        <strong style="font-size: 28px; line-height: 1.2">{{ j.sc }}</strong>
        <span style="font-size: 15px; min-height: 19px">{{ j.d }}</span>
        <span style="font-size: 13px">{{ j.t }}</span>
      </button>
    </sc-for>
  </div>
  <div style="background: #fff; border-radius: 20px; display: flex; flex-direction: column; gap: 12px; padding: 16px 10px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">La partie en direct</h2>
    <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">{{ direct.etat }}</p>
    <sc-for list="{{ direct.q }}" as="q" hint-placeholder-count="2">
      <table class="sc" style="width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: clip; border-radius: 12px">
        <thead>
          <tr>
            <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 20%">Trou</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center">{{ c.k }}</th>
            </sc-for>
            <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 12%">{{ q.t }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" style="background: #DDEBB6; font-size: 13px; font-weight: 500; padding: 6px 0">Par</th>
            <sc-for list="{{ q.h }}" as="c" hint-placeholder-count="9">
              <td style="background: #DDEBB6; font-size: 14px; text-align: center">{{ c.par }}</td>
            </sc-for>
            <td style="background: #DDEBB6; font-size: 14px; text-align: center">{{ q.par }}</td>
          </tr>
          <sc-for list="{{ q.l }}" as="j" hint-placeholder-count="3">
            <tr>
              <th scope="row" style="font-size: 12px; font-weight: 600; padding: 9px 0; border-bottom: 1px solid #DFE6D8; overflow-wrap: anywhere">{{ j.n }}</th>
              <sc-for list="{{ j.c }}" as="c" hint-placeholder-count="9">
                <td style="font-size: 15px; text-align: center; border-bottom: 1px solid #DFE6D8; background: {{ c.bg }}; font-weight: {{ c.w }}">{{ c.s }}</td>
              </sc-for>
              <td style="font-size: 15px; font-weight: 700; text-align: center; border-bottom: 1px solid #DFE6D8">{{ j.t }}</td>
            </tr>
          </sc-for>
        </tbody>
      </table>
    </sc-for>
    <span style="display: inline-flex; gap: 6px; align-items: center; font-size: 13px; color: #52645A"><span style="width: 16px; height: 16px; border-radius: 4px; background: #C3DD8B"></span>Trou gagné seul</span>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; padding: 16px 10px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">{{ detail.t }}</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Touchez un joueur en haut pour voir sa carte complète.</p>
${CARTE}  </div>
  </sc-if>
`;
