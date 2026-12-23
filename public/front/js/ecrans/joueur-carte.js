ECRANS["joueur-carte"] = `
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Coups</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ live.tot }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">au total</span>
    </div>
    <div style="background: #FFF6DF; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Score</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ live.d }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">face au par</span>
    </div>
    <div style="background: #D3EAF8; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Trous</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ live.n }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">sur {{ live.nt }}</span>
    </div>
  </div>
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; padding: 16px 10px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Ma carte</h2>
    <sc-for list="{{ live.q }}" as="q" hint-placeholder-count="2">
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
  <sc-if value="{{ live.suite }}" hint-placeholder-val="{{ false }}">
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
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">Joueurs et scores fictifs, pour l'exemple.</p>
`;
