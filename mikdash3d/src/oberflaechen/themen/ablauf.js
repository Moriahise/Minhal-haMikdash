// Menü »Ablauf« der Themen mit eigenen Schritten: die vorhandene Steuerung als Ganzes, neu geordnet.
import './themen.css';
import { BIK_STAGES, country } from '../../data/orte.js';
import { PARA_STAGES } from '../../data/para.js';
import { ritualPhase, ritualStepData } from '../../data/riten.js';
import { bikPhase } from '../../scene/bikkurim3d.js';
import { themenname } from './themen.js';
import { leihe, menuefeld, neu } from '../betrachten/hilfen.js';
import { erzeugeMenue } from '../menue.js';

const TEILE = ['bikpanel', 'ritualpanel', 'parasettings', 'ritualstory'];

export function schritt() {
  if (country.scope === 'bikkurim') {
    const { stage } = bikPhase();
    return { nr: stage + 1, von: BIK_STAGES.length, name: BIK_STAGES[stage][0] };
  }
  return {
    nr: ritualPhase().stage + 1,
    von: country.scope === 'para' ? PARA_STAGES.length : 10,
    name: ritualStepData()[0],
  };
}
export function ablaufmenue(knopf) {
  let hole = null;
  const menue = erzeugeMenue({
    knopf,
    titel: () => {
      const { nr, von } = schritt();
      return `${themenname()} · Schritt ${nr} von ${von}`;
    },
    inhalt: (el) => {
      const form = neu('div', 'bt-form bt-ablauf');
      hole = leihe(
        form,
        TEILE.map((id) => document.getElementById(id)),
      );
      el.append(form);
      return () => {};
    },
  });
  menuefeld(knopf).classList.add('bt-ablauffeld');
  const { entferne } = menue;
  menue.entferne = () => {
    hole?.();
    entferne();
  };
  return menue;
}
