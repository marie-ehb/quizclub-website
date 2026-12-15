import { getTot, medaille, winnaar, aantalGeslaagden, gemiddelde } from '../stats.js';

let fouten = 0;

function check(naam, gekregen, verwacht) {
  if (Object.is(gekregen, verwacht)) {
    console.log(`OK ${naam}`);
  } else {
    console.log(`FOUT ${naam} (verwacht: ${verwacht}, gekregen: ${gekregen})`);
    fouten++;
  }
}

const gemisteRonde = { naam: 'Alex', r1: 0, r2: 14 };
check('gemiste ronde telt als 0', getTot(gemisteRonde), 14);

const totaal35 = { naam: 'Sam', r1: 20, r2: 15 };
check('totaal van precies 35', getTot(totaal35), 35);
check('medaille goud vanaf 35', medaille(getTot(totaal35)), 'goud');
check('medaille zilver vanaf 30', medaille(30), 'zilver');
check('medaille brons vanaf 25', medaille(25), 'brons');
check('geen medaille onder 25', medaille(24), '');

const gelijkeTotalen = [
  { naam: 'Sam', r1: 20, r2: 10 },
  { naam: 'Robin', r1: 15, r2: 15 },
];
check('gelijk totaal: hoogste score in ronde 2 wint', winnaar(gelijkeTotalen).naam, 'Robin');

const volledigGelijk = [
  { naam: 'Eerste', r1: 15, r2: 15 },
  { naam: 'Tweede', r1: 15, r2: 15 },
];
check('bij gelijke rondes wint de eerste in de lijst', winnaar(volledigGelijk).naam, 'Eerste');

const spelers = [
  { naam: 'Alex', r1: 12, r2: 8 },
  gemisteRonde,
  { naam: 'Robin', r1: 20, r2: 5 },
];
check('aantal geslaagden met minstens 20 punten', aantalGeslaagden(spelers), 2);
check('gemiddelde van drie spelers', gemiddelde(spelers), 59 / 3);

if (fouten > 0) {
  process.exitCode = 1;
}
