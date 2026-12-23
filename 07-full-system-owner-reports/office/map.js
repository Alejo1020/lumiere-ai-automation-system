// Lumière · Oficina de IA — floor plan. Seen from the front: x goes right, z comes towards the viewer; 32 plan px per unit.
// Where things are comes from office3d.js; which tiles are free comes from clay/meta.js (photographed from above).
// Plano de la oficina. Las posiciones salen de office3d.js; por dónde se puede caminar sale de clay/meta.js.
window.LumiMap = (() => {
  'use strict';
  const T = 16, U = 32, COLS = 56, ROWS = 30, plan = window.LumiPlan;
  const at = (x, z, dir) => ({ x: x * U, y: z * U, dir });
  const blocked = plan.map(row => [...row].map(c => c === '#'));
  // label: where the room name sits / dónde va el nombre de la sala
  const ZONES = [
    { key: 'recepcion', label: [2.4, 6.79] }, { key: 'equipo', label: [12.9, 6.79] }, { key: 'duena', label: [26.4, 6.79] },   // on the low walls / sobre los muros bajos
    { key: 'estudio', label: [2.4, 14.6] }, { key: 'cafe', label: [10.4, 14.6] }, { key: 'lounge', label: [20.8, 14.68] }
  ];
  // seat: where the person works; plate: where the name goes / asiento y placa con el nombre
  const DESKS = [
    { id: 'P30', seat: at(4.0, 2.2), plate: [4.1, 3.4, 0.45] }, { id: 'P31', seat: at(13.4, 3.05), plate: [13.4, 4.35, 0.45] }, { id: 'P32', seat: at(16.3, 3.05), plate: [16.3, 4.35, 0.45] },
    { id: 'P33', seat: at(19.2, 3.05), plate: [19.2, 4.35, 0.45] }, { id: 'P34', seat: at(2.6, 11.05), plate: [2.6, 12.35, 0.45] }, { id: 'P35', seat: at(6.5, 11.05), plate: [6.5, 12.35, 0.45] },
    { id: 'OWNER', seat: at(24.7, 2.2), plate: [24.7, 3.65, 0.42] }
  ];
  const SEATS = {
    sofaRecepcion: [at(8.15, 0.99, 'down'), at(9.35, 0.99, 'down')],
    sillaElena: at(1.65, 13.25, 'up'), sillaDaniel: at(7.35, 13.25, 'up'),
    banquitos: [at(10.35, 12.7, 'right'), at(12.45, 12.7, 'left'), at(14.35, 12.7, 'right'), at(16.45, 12.7, 'left')],
    sofaA: [at(20.2, 10.66, 'down'), at(21.4, 10.66, 'down')], sofaB: [at(20.2, 13.54, 'up'), at(21.4, 13.54, 'up')],
    reunion: [at(24.65, 10.82, 'down'), at(25.95, 10.82, 'down'), at(24.65, 13.03, 'up'), at(25.95, 13.03, 'up')]
  };
  const SPOTS = {
    mostrador: [at(2.6, 4.1, 'up'), at(5.45, 4.1, 'up')], cafetera: at(10.1, 10.6, 'up'), agua: at(16.2, 10.35, 'up'),
    puertaDuena: at(24.3, 7.9, 'up'), entrada: at(0.9, 7.9), porche: at(-0.98, 7.9), afuera: at(-0.98, 6.5)
  };
  const CHATS = [[at(9.2, 7.9, 'right'), at(10.4, 7.9, 'left')], [at(19.6, 7.9, 'right'), at(20.8, 7.9, 'left')], [at(13.1, 11.1, 'right'), at(14.3, 11.1, 'left')], [at(8.2, 5.4, 'right'), at(9.4, 5.4, 'left')]];
  // where the client of a story stands with each agent / dónde se para la clienta de la historia con cada agente
  const VISIT = { P30: at(6.55, 3.6, 'left'), P31: at(14.85, 4.75, 'left'), P32: at(17.75, 4.75, 'left'), P33: at(20.75, 4.75, 'left'), P34: at(4.3, 12.4, 'left'), P35: at(8.25, 12.4, 'left'), OWNER: at(26.75, 4.75, 'left'), sofa: SEATS.sofaRecepcion[0] };
  return { T, U, COLS, ROWS, blocked, ZONES, DESKS, SEATS, SPOTS, CHATS, VISIT, CAT: at(9.75, 3.55), COFFEE: [10.1, 9.5, 1.65] };
})();
