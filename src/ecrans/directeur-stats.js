import { ECRANS } from './_cadre.js';
ECRANS["directeur-stats"] = `
  <div role="group" aria-label="Statistique" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
    <sc-for list="{{ choix }}" as="t" hint-placeholder-count="6">
      <button aria-pressed="{{ t.on }}" onClick="{{ t.go }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 48px; padding: 6px 8px; border-radius: 16px; font-size: 15px; line-height: 1.2; font-weight: 600; background: {{ t.bg }}; color: {{ t.fg }}">{{ t.l }}</button>
    </sc-for>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">{{ st.t }}</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">{{ st.def }}</p>
    <sc-for list="{{ lignes }}" as="s" hint-placeholder-count="10">
      <button onClick="{{ s.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; padding: 0; color: #14261A; text-align: left; display: grid; grid-template-columns: 92px minmax(0, 1fr) 50px; gap: 8px; align-items: center; min-height: 44px; font-size: 15px">
        <span style="font-weight: {{ s.w }}">{{ s.n }}</span>
        <span aria-hidden="true" style="position: relative; display: block; height: 22px; border-radius: 11px; background: #DDEBB6">
          <span style="position: absolute; top: 0; bottom: 0; left: {{ s.mp }}%; width: 2px; background: #37793F"></span>
          <span style="position: absolute; top: 3px; left: {{ s.p }}%; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; box-sizing: border-box; background: {{ s.ball }}; border: 2px solid {{ s.rim }}"></span>
          <svg viewBox="0 0 14 22" width="14" height="22" style="position: absolute; right: 5px; top: 0">
            <rect x="2" y="3" width="2" height="16" fill="#1D5430"/>
            <path d="M4 3L13 7L4 11Z" fill="#D8392B"/>
          </svg>
        </span>
        <strong style="text-align: right">{{ s.v }}</strong>
      </button>
    </sc-for>
    <sc-if value="{{ aLignes }}"><p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Plus la balle est près du drapeau, mieux c'est. Trait vert : moyenne de l'équipe, {{ st.m }}.</p></sc-if>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Toutes les stats</h2>
    <table class="sc sc-large" style="table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: clip; border-radius: 12px">
      <thead>
        <tr>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 22%; font-size: 12px; text-align: left; padding-left: 8px">Joueur</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Score</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Fair.</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Green</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Putts</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Par sauvé</th>
          <th scope="col" style="padding: 7px 0; font-size: 13px; font-weight: 600; background: #1D5430; color: #fff; text-align: center; width: 13%; font-size: 12px">Sable</th>
        </tr>
      </thead>
      <tbody>
        <sc-for list="{{ tab }}" as="r" hint-placeholder-count="10">
          <tr>
            <th scope="row" style="text-align: left; font-size: 13px; font-weight: 600; padding: 11px 0 11px 4px; border-bottom: 1px solid #DFE6D8">{{ r.n }}</th>
            <sc-for list="{{ r.c }}" as="c" hint-placeholder-count="6">
              <td style="text-align: center; font-size: 13px; border-bottom: 1px solid #DFE6D8; background: {{ c.bg }}; font-weight: {{ c.w }}">{{ c.v }}</td>
            </sc-for>
          </tr>
        </sc-for>
      </tbody>
    </table>
    <div style="display: flex; gap: 14px; font-size: 13px; color: #52645A">
      <span style="display: inline-flex; gap: 6px; align-items: center"><span style="width: 16px; height: 16px; border-radius: 4px; background: #C3DD8B"></span>Meilleur</span>
      <span style="display: inline-flex; gap: 6px; align-items: center"><span style="width: 16px; height: 16px; border-radius: 4px; background: #F9CFC8"></span>Moins bon</span>
    </div>
  </div>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
