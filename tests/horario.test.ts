/** El cartel de «Abierto ahora» no puede mandar a nadie a una tienda cerrada. Se ejecuta antes de publicar (npm test). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { festivos, getOpenState, schedule } from '../src/app/data/business.ts';

// Hora de Madrid en invierno (UTC+1): 11:00 en Lora del Río son las 10:00 UTC.
const madrid = (fecha: string, hora: string) => new Date(`${fecha}T${hora}:00+01:00`);

test('un día normal en horario, abierto', () => {
  assert.deepEqual(getOpenState(madrid('2026-12-22', '11:00')), { open: true, label: 'Abierto ahora · cierra a las 14:00' });
});

test('en festivo, cerrado aunque sea la hora de abrir, y dice cuándo abre', () => {
  // Viernes 25 de diciembre; el sábado 26 abre.
  assert.deepEqual(getOpenState(madrid('2026-12-25', '11:00')), { open: false, label: 'Cerrado hoy: Navidad · abre mañana a las 9:00' });
  // Martes 8 de diciembre, con el lunes 7 también festivo.
  assert.equal(getOpenState(madrid('2026-12-08', '11:00')).open, false);
});

test('la víspera de un festivo no promete abrir al día siguiente', () => {
  // Jueves 24 por la noche: el viernes es Navidad, abre el sábado.
  assert.deepEqual(getOpenState(madrid('2026-12-24', '21:30')), { open: false, label: 'Cerrado · abre el sábado a las 9:00' });
  // Sábado 5 por la tarde: domingo, lunes 7 y martes 8 cerrados.
  assert.deepEqual(getOpenState(madrid('2026-12-05', '16:00')), { open: false, label: 'Cerrado · abre el miércoles a las 9:00' });
});

test('si falta una semana o más, dice el día y el mes', () => {
  const cierre = Object.fromEntries(['2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04', '2027-02-05', '2027-02-06'].map((d) => [d, 'Vacaciones']));
  assert.equal(getOpenState(madrid('2027-01-31', '12:00'), cierre).label, 'Cerrado · abre el lunes 8 de febrero a las 9:00');
});

test('cerca de medianoche cuenta el día de Madrid, no el del visitante', () => {
  assert.equal(getOpenState(new Date('2026-12-24T23:30:00Z')).label, 'Cerrado hoy: Navidad · abre mañana a las 9:00');
});

test('el horario escrito avisa de los festivos', () => {
  assert.ok(schedule.some(({ day, hours }) => /festivos/i.test(day) && hours === 'Cerrado'));
});

test('todas las fechas de festivos son válidas', () => {
  for (const f of Object.keys(festivos)) assert.equal(new Date(`${f}T12:00:00Z`).toISOString().slice(0, 10), f);
});
