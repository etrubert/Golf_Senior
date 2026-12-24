import { ECRANS } from './_cadre.js';
import { DIRECT } from './_direct.js';
ECRANS["joueur-fin"] = `
  <sc-if value="{{ finAttente }}"><p role="status" style="margin: 0; background: #FBE3A0; border-radius: 16px; padding: 16px; font-size: 16px; line-height: 1.4">{{ finAttente }}</p></sc-if>
${DIRECT}  <sc-if value="{{ fin.ok }}">
  <div style="background: #1D5430; color: #fff; border-radius: 20px; padding: 18px 14px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-direction: column; gap: 2px; padding: 0 4px">
      <h2 style="margin: 0; font-size: 26px; line-height: 1.2; font-weight: 700">{{ fin.titre }}</h2>
      <span style="font-size: 15px">{{ fin.sous }}</span>
    </div>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
      <sc-for list="{{ fin.podium }}" as="j" hint-placeholder-count="3">
        <div style="background: {{ j.bg }}; color: {{ j.fg }}; border-radius: 16px; padding: 12px 4px; display: flex; flex-direction: column; align-items: center; gap: 4px">
          <span style="font-size: 14px; font-weight: 600">{{ j.rk }}</span>
          <span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; background: {{ j.ab }}; color: {{ j.af }}">{{ j.i }}</span>
          <strong style="font-size: 15px; font-weight: 600">{{ j.vous }}</strong>
          <strong style="font-size: 32px; line-height: 1">{{ j.sc }}</strong>
          <span style="font-size: 15px">{{ j.d }}</span>
        </div>
      </sc-for>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">La partie résumée</h2>
    <sc-for list="{{ fin.resume }}" as="x" hint-placeholder-count="4">
      <div style="display: flex; flex-direction: column; gap: 1px">
        <span style="font-size: 14px; color: #52645A">{{ x.l }}</span>
        <span style="font-size: 16px; line-height: 1.4; font-weight: 500">{{ x.v }}</span>
      </div>
    </sc-for>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Le match, trou après trou</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Score face au par. La ligne la plus basse est devant.</p>
    <div style="display: flex; gap: 6px">
      <div style="position: relative; width: 28px; height: 150px; font-size: 13px; color: #52645A">
        <sc-for list="{{ fin.axe }}" as="a" hint-placeholder-count="3">
          <span style="position: absolute; right: 0; top: {{ a.y }}px; line-height: 16px; margin-top: -8px">{{ a.l }}</span>
        </sc-for>
      </div>
      <svg viewBox="0 0 290 150" role="img" aria-label="Écart au par des joueurs, trou après trou" style="flex: 1 1 0; min-width: 0; height: 150px; display: block">
        <sc-for list="{{ fin.axe }}" as="a" hint-placeholder-count="3">
          <path d="{{ a.p }}" stroke="#DFE6D8" stroke-width="1.5" fill="none"></path>
        </sc-for>
        <sc-for list="{{ fin.js }}" as="j" hint-placeholder-count="3">
          <path d="{{ j.path }}" stroke="{{ j.col }}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"></path>
        </sc-for>
      </svg>
    </div>
    <div style="display: flex; justify-content: space-between; padding-left: 34px; font-size: 13px; color: #52645A">
      <span>Trou 1</span>
      <span>Trou {{ fin.dernier }}</span>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 14px">
      <sc-for list="{{ fin.js }}" as="j" hint-placeholder-count="3">
        <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 18px; height: 5px; border-radius: 3px; background: {{ j.col }}"></span>{{ j.vous }}</span>
      </sc-for>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; padding: 16px 10px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Les cartes</h2>
    <sc-for list="{{ fin.q }}" as="q" hint-placeholder-count="2">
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
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Toutes les stats</h2>
    <table class="sc" style="width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: clip; border-radius: 12px">
      <thead>
        <tr>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 37%; text-align: left; padding-left: 8px">Stat</th>
          <sc-for list="{{ fin.js }}" as="j" hint-placeholder-count="3">
            <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; font-size: 12px">{{ j.vous }}</th>
          </sc-for>
        </tr>
      </thead>
      <tbody>
        <sc-for list="{{ fin.stats }}" as="s" hint-placeholder-count="10">
          <tr>
            <th scope="row" style="text-align: left; font-size: 14px; font-weight: 500; padding: 10px 0 10px 4px; border-bottom: 1px solid #DFE6D8">{{ s.l }}</th>
            <sc-for list="{{ s.c }}" as="c" hint-placeholder-count="3">
              <td style="text-align: center; font-size: 15px; border-bottom: 1px solid #DFE6D8; background: {{ c.bg }}; font-weight: {{ c.w }}">{{ c.v }}</td>
            </sc-for>
          </tr>
        </sc-for>
      </tbody>
    </table>
    <span style="display: inline-flex; gap: 6px; align-items: center; font-size: 13px; color: #52645A"><span style="width: 16px; height: 16px; border-radius: 4px; background: #C3DD8B"></span>Meilleur</span>
  </div>
  </sc-if>
  <p role="status" style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 15px">{{ note }}</p>
  <button onClick="{{ versAccueil }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px">Retour à l'accueil</button>
`;
