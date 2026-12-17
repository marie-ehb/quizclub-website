import { randomUUID } from 'node:crypto';

export function maakNieuwQuizspel(namen) {
  if (!Array.isArray(namen)) {
    throw new TypeError('Spelers moet een lijst zijn.');
  }

  const opgeschoondeNamen = namen.map((naam) => typeof naam === 'string' ? naam.trim() : '');

  if (opgeschoondeNamen.length < 2 || opgeschoondeNamen.length > 10) {
    throw new RangeError('Een quizspel heeft minimaal 2 en maximaal 10 spelers.');
  }

  if (opgeschoondeNamen.some((naam) => naam.length === 0)) {
    throw new TypeError('Elke speler heeft een naam nodig.');
  }

  if (new Set(opgeschoondeNamen).size !== opgeschoondeNamen.length) {
    throw new TypeError('Elke spelernaam moet uniek zijn.');
  }

  return {
    id: randomUUID(),
    ronde: 1,
    huidigVraag: null,
    spelBezig: true,
    categorieen: { 1: null, 2: null },
    vragenPerRonde: { 1: [], 2: [] },
    vraagIndex: 0,
    spelerIndex: 0,
    spelers: opgeschoondeNamen.map((naam) => ({
      naam,
      r1: 0,
      r2: 0,
      gestopt: false,
    })),
  };
}

export function verwerkAntwoord(speler, ronde, isJuist) {
  if (!speler || typeof speler !== 'object') {
    throw new TypeError('Een geldige speler is vereist.');
  }
  if (ronde !== 1 && ronde !== 2) {
    throw new RangeError('Ronde moet 1 of 2 zijn.');
  }
  if (typeof isJuist !== 'boolean') {
    throw new TypeError('Het antwoord moet als juist of onjuist worden meegegeven.');
  }

  const scoreVeld = ronde === 1 ? 'r1' : 'r2';
  const score = speler[scoreVeld];
  if (!Number.isInteger(score) || score < 0 || score > 20 || score % 2 !== 0) {
    throw new RangeError('De rondescore moet een even getal tussen 0 en 20 zijn.');
  }
  if (isJuist && score === 20) {
    throw new RangeError('De maximumscore voor deze ronde is al bereikt.');
  }

  speler[scoreVeld] = score + (isJuist ? 2 : 0);
  return speler[scoreVeld];
}
