import { ECRANS } from './_cadre.js';
ECRANS["directeur-joueurs"] = `
  <div role="group" aria-label="Choisir un joueur" style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px 0">
    <sc-for list="{{ joueurs }}" as="j" hint-placeholder-count="10">
      <button aria-pressed="{{ j.on }}" onClick="{{ j.go }}" style="font-family: inherit; cursor: pointer; border: 0; background: none; padding: 4px 0; color: #14261A; display: flex; flex-direction: column; align-items: center; gap: 4px">
        <span style="border-radius: 50%; padding: 3px; border: 2.5px solid {{ j.ring }}">
          <span aria-hidden="true" style="flex: 0 0 auto; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; background: {{ j.ab }}; color: {{ j.af }}">{{ j.i }}</span>
        </span>
        <span style="font-size: 12px; font-weight: {{ j.w }}">{{ j.n }}</span>
      </button>
    </sc-for>
  </div>
  <div style="background: #1D5430; color: #fff; border-radius: 20px; padding: 18px; display: flex; align-items: center; gap: 14px">
    <span aria-hidden="true" style="flex: 0 0 auto; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; background: {{ f.ab }}; color: {{ f.af }}">{{ f.i }}</span>
    <div style="flex: 1 1 0; display: flex; flex-direction: column; gap: 2px">
      <h2 style="margin: 0; font-size: 24px; font-weight: 700">{{ f.n }}</h2>
      <span style="font-size: 15px; line-height: 1.4">{{ f.tr }}</span>
    </div>
    <div style="text-align: center">
      <strong style="display: block; font-size: 32px; line-height: 1">{{ f.rk }}</strong>
      <span style="font-size: 14px">{{ f.sur }}</span>
    </div>
  </div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Score moyen</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ f.sc }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">{{ f.d }}</span>
    </div>
    <div style="background: #FFF6DF; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Meilleur</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ f.min }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">{{ f.np }}</span>
    </div>
    <div style="background: #D3EAF8; border-radius: 16px; padding: 12px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; line-height: 1.25">Putts</span>
      <strong style="font-size: 25px; line-height: 1.2">{{ f.putt }}</strong>
      <span style="font-size: 13px; line-height: 1.25; color: #3B4C40">par partie</span>
    </div>
  </div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
    <div style="background: #DDEBB6; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 4px">
      <strong style="font-size: 15px">Points forts</strong>
      <span style="font-size: 14px; line-height: 1.4">{{ f.good }}</span>
    </div>
    <div style="background: #FBE3A0; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 4px">
      <strong style="font-size: 15px">À travailler</strong>
      <span style="font-size: 14px; line-height: 1.4">{{ f.weak }}</span>
    </div>
  </div>
  <sc-if value="{{ f.aBarres }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Score, partie après partie</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Barre basse, bon score.</p>
    <div style="display: flex; align-items: flex-end; gap: 14px; height: 150px; border-bottom: 1px solid #DFE6D8; padding: 0 8px">
      <sc-for list="{{ f.bars }}" as="b" hint-placeholder-count="4">
        <div style="flex: 1 1 0; display: flex; flex-direction: column; align-items: center; gap: 4px">
          <strong style="font-size: 17px">{{ b.v }}</strong>
          <span style="font-size: 13px; color: #52645A">{{ b.d }}</span>
          <span style="display: block; width: 100%; height: {{ b.h }}px; border-radius: 8px 8px 0 0; background: {{ b.bg }}"></span>
        </div>
      </sc-for>
    </div>
    <div style="display: flex; gap: 14px; padding: 0 8px">
      <sc-for list="{{ f.bars }}" as="b" hint-placeholder-count="4">
        <span style="flex: 1 1 0; text-align: center; font-size: 13px; color: #52645A">{{ b.j }}</span>
      </sc-for>
    </div>
  </div>
  </sc-if>
  <sc-if value="{{ f.aTrous }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">{{ f.n }} face à l'équipe</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A">Plus la balle est près du drapeau, mieux c'est. Le trait vert : la moyenne de l'équipe.</p>
    <sc-for list="{{ f.vs }}" as="s" hint-placeholder-count="6">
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
  <sc-if value="{{ f.aTrous }}">
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Trous joués : {{ f.nb }}</h2>
    <sc-for list="{{ f.dist }}" as="x" hint-placeholder-count="4">
      <div style="display: grid; grid-template-columns: 112px minmax(0, 1fr) 28px; gap: 8px; align-items: center; font-size: 15px">
        <span>{{ x.l }}</span>
        <span style="display: block; height: 16px; border-radius: 8px; width: {{ x.p }}%; background: {{ x.bg }}"></span>
        <strong style="text-align: right">{{ x.v }}</strong>
      </div>
    </sc-for>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; border-top: 1px solid #DFE6D8; padding-top: 12px; text-align: center">
      <sc-for list="{{ f.by }}" as="x" hint-placeholder-count="3">
        <div style="display: flex; flex-direction: column">
          <span style="font-size: 14px; color: #52645A">{{ x.l }}</span>
          <strong style="font-size: 20px">{{ x.v }}</strong>
        </div>
      </sc-for>
    </div>
  </div>
  </sc-if>
  <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; text-align: center; font-size: 13px">{{ note }}</p>
`;
