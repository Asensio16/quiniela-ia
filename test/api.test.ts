import assert from "node:assert/strict";
import test from "node:test";
import { jornadaFromApi } from "../src/data";
import { scoresFromApi } from "../src/market";

const partidos = Array.from({ length: 15 }, (_, i) => ({ num: i + 1, local: `L${i + 1}`, visitante: `V${i + 1}` }));
const gen = { jornada: 33, temporada: 2027, fechaFinApuestas: 1798891200, ultimaJornadaEscrutada: { jornada: 31 } };
const prob = { numJornada: "33", numTemporada: "2027", partidos: { real: [{ numero: 1, porc_1_dec: 21, porc_X_dec: 25, porc_2_dec: 54 }] } };

test("API: jornada, cierre y cuotas", () => {
  const j = jornadaFromApi(gen, { jornada: 33, partidos }, prob);
  assert.equal(j.matches.length, 14);
  assert.deepEqual(j.pleno15, { home: "L15", away: "V15" });
  assert.equal(j.closing, 1798891200000);
  assert.equal(j.escrutada, 31);
  assert.equal(j.market?.real[1].p2, 0.54);
});

test("API: rechaza otra jornada o partidos incompletos, y no mezcla cuotas de otra jornada", () => {
  assert.throws(() => jornadaFromApi(gen, { jornada: 32, partidos }, prob));
  assert.throws(() => jornadaFromApi(gen, { jornada: 33, partidos: partidos.slice(0, 9) }, prob));
  assert.equal(jornadaFromApi(gen, { jornada: 33, partidos }, { ...prob, numJornada: "32" }).market, null);
});

test("API: marcadores, sin contar los no jugados", () => {
  assert.deepEqual(scoresFromApi({ partidos: [{ num: 1, resultado: "4-0" }, { num: 2, resultado: "null-null" }] }), { 1: [4, 0] });
});
