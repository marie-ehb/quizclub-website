import { readFileSync } from 'node:fs';
import { getTot, medaille, isGeslaagd, winnaar, aantalGeslaagden, gemiddelde, spelerStatistieken } from '../stats.js';
import {
  maakNieuwQuizspel,
  valideerSpelActie,
  valideerVraagActie,
  verwerkAntwoord,
} from '../quiz.js';

let fouten = 0;

function check(naam, gekregen, verwacht) {
  if (Object.is(gekregen, verwacht)) {
    console.log(`OK ${naam}`);
  } else {
    console.log(`FOUT ${naam} (verwacht: ${verwacht}, gekregen: ${gekregen})`);
    fouten++;
  }
}

function wordtAfgewezen(actie) {
  try {
    actie();
  } catch {
    return true;
  }
  return false;
}

const vragen = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8'));
const categorieen = ['Cultuur', 'Actualiteit', 'Geschiedenis', 'Wetenschap', 'Sport'];
check('vraagbestand bevat precies 250 vragen', vragen.length, 250);
check(
  'vraagbestand bevat alle vereiste categorieën',
  [...new Set(vragen.map((vraag) => vraag.categorie))].sort().join(','),
  categorieen.slice().sort().join(','),
);
for (const categorie of categorieen) {
  const categorievraag = vragen.filter((vraag) => vraag.categorie === categorie);
  check(`${categorie} bevat 50 vragen`, categorievraag.length, 50);
  for (let moeilijkheid = 1; moeilijkheid <= 5; moeilijkheid++) {
    check(
      `${categorie} bevat 10 vragen op moeilijkheid ${moeilijkheid}`,
      categorievraag.filter((vraag) => vraag.moeilijkheid === moeilijkheid).length,
      10,
    );
  }
}
check(
  'elke vraag heeft tekst, vier keuzes en één geldige juiste keuze',
  vragen.every((vraag) =>
    typeof vraag.vraag === 'string' &&
    vraag.vraag.length > 0 &&
    Array.isArray(vraag.keuzes) &&
    vraag.keuzes.length === 4 &&
    Number.isInteger(vraag.juist) &&
    vraag.juist >= 0 &&
    vraag.juist < vraag.keuzes.length
  ),
  true,
);

const gemisteRonde = { naam: 'Alex', r1: 0, r2: 14 };
check('gemiste ronde telt als 0', getTot(gemisteRonde), 14);

const totaal35 = { naam: 'Sam', r1: 20, r2: 15 };
check('totaal van precies 35', getTot(totaal35), 35);
check('medaille goud vanaf 35', medaille(getTot(totaal35)), 'goud');
check('medaille zilver vanaf 30', medaille(30), 'zilver');
check('medaille brons vanaf 25', medaille(25), 'brons');
check('geen medaille onder 25', medaille(24), '');
check('brons net onder zilver', medaille(29), 'brons');
check('zilver net onder goud', medaille(34), 'zilver');
check('geslaagd vanaf 20 punten', isGeslaagd({ r1: 12, r2: 8 }), true);
check('niet geslaagd onder 20 punten', isGeslaagd({ r1: 12, r2: 7 }), false);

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
check(
  'hoogste totaal wint zonder toepassing van de gelijkspelregels',
  winnaar([{ naam: 'Hoog ronde 2', r1: 15, r2: 10 }, { naam: 'Hoog totaal', r1: 20, r2: 10 }]).naam,
  'Hoog totaal',
);
check('totaal kan 40 punten bedragen', getTot({ r1: 20, r2: 20 }), 40);

const spelers = [
  { naam: 'Alex', r1: 12, r2: 8 },
  gemisteRonde,
  { naam: 'Robin', r1: 20, r2: 5 },
];
check('aantal geslaagden met minstens 20 punten', aantalGeslaagden(spelers), 2);
check('gemiddelde van drie spelers', gemiddelde(spelers), 59 / 3);

const spelerArchief = [
  { datum: '2024-01-01', naam: 'Alex', r1: 20, r2: 15 },
  { datum: '2024-02-01', naam: 'Alex', r1: 19, r2: 16 },
  { datum: '2024-03-01', naam: 'Alex', r1: 19, r2: 16 },
  { datum: '2024-04-01', naam: 'Alex', r1: 15, r2: 15 },
  { datum: '2024-05-01', naam: 'Alex', r1: 15, r2: 10 },
  { datum: '2024-06-01', naam: 'Alex', r1: 12, r2: 12 },
  { datum: '2024-07-01', naam: 'Alex', r2: 25 },
  { datum: '2024-08-01', naam: 'Robin', r1: 20, r2: 20 },
];
const alexStatistieken = spelerStatistieken(spelerArchief, 'Alex');
check('beste avond heeft hoogste totaal en hoogste ronde 2', alexStatistieken.besteAvond.datum, '2024-02-01');
check('beste avond toont de verwachte totaalscore', getTot(alexStatistieken.besteAvond), 35);
check('telt gouden, zilveren en bronzen medailles', alexStatistieken.aantalMedailles, 6);
check('gemiste ronde telt als 0 bij medailletelling', medaille(getTot(spelerArchief[6])), 'brons');

const gelijkeBesteAvonden = [
  { datum: '2024-01-01', naam: 'Alex', r1: 15, r2: 15 },
  { datum: '2024-02-01', naam: 'Alex', r1: 16, r2: 14 },
];
check(
  'bij gelijke totaalscore en ronde 2 blijft de eerste avond',
  spelerStatistieken(gelijkeBesteAvonden, 'Alex').besteAvond.datum,
  '2024-01-01',
);

const onbekendeStatistieken = spelerStatistieken(spelerArchief, 'Onbekend');
check('speler zonder resultaten heeft geen beste avond', onbekendeStatistieken.besteAvond, null);
check('speler zonder resultaten heeft nul medailles', onbekendeStatistieken.aantalMedailles, 0);

const quizspel = maakNieuwQuizspel(['Alex', 'Robin']);
const tweedeQuizspel = maakNieuwQuizspel(['Alex', 'Robin']);
check('nieuw quizspel start in ronde 1', quizspel.ronde, 1);
check('nieuw quizspel heeft geen huidige vraag', quizspel.huidigVraag, null);
check('nieuw quizspel is actief', quizspel.spelBezig, true);
check('nieuw quizspel krijgt een unieke id', typeof quizspel.id, 'string');
check('nieuw quizspel krijgt een andere id dan het vorige spel', quizspel.id !== tweedeQuizspel.id, true);
check('nieuw quizspel bevat alle spelers', quizspel.spelers.length, 2);
check('speler start met score 0 in beide rondes', quizspel.spelers[0].r1 + quizspel.spelers[0].r2, 0);
check('speler start niet gestopt', quizspel.spelers[0].gestopt, false);
quizspel.huidigVraag = {};
quizspel.vraagIndex = 3;
const contextVraag = {
  gameId: quizspel.id,
  ronde: 1,
  vraagIndex: 3,
  spelerIndex: 0,
};
check('huidige spel-, ronde- en vraagcontext is geldig', valideerVraagActie(quizspel, contextVraag), undefined);
check(
  'actie van een ander spel wordt geweigerd',
  wordtAfgewezen(() => valideerSpelActie(quizspel, { ...contextVraag, gameId: 'ander-spel' })),
  true,
);
check(
  'actie van een vorige ronde wordt geweigerd',
  wordtAfgewezen(() => valideerSpelActie(quizspel, { ...contextVraag, ronde: 2 })),
  true,
);
check(
  'herhaalde actie voor een vorige vraag wordt geweigerd',
  wordtAfgewezen(() => valideerVraagActie(quizspel, { ...contextVraag, vraagIndex: 2 })),
  true,
);
check(
  'actie van een andere speler wordt geweigerd',
  wordtAfgewezen(() => valideerVraagActie(quizspel, { ...contextVraag, spelerIndex: 1 })),
  true,
);
quizspel.spelers[0].gestopt = true;
check(
  'gestopte speler kan geen vraagactie meer uitvoeren',
  wordtAfgewezen(() => valideerVraagActie(quizspel, contextVraag)),
  true,
);
quizspel.spelers[0].gestopt = false;
quizspel.huidigVraag = null;
check(
  'vraagactie zonder actieve vraag wordt geweigerd',
  wordtAfgewezen(() => valideerVraagActie(quizspel, contextVraag)),
  true,
);
quizspel.huidigVraag = {};

const scoreSpeler = { r1: 0, r2: 0 };
check('juist antwoord levert 2 punten op', verwerkAntwoord(scoreSpeler, 1, true), 2);
check('fout antwoord levert 0 punten op', verwerkAntwoord(scoreSpeler, 1, false), 2);
for (let i = 0; i < 9; i++) verwerkAntwoord(scoreSpeler, 1, true);
check('rondescore wordt begrensd op 20', scoreSpeler.r1, 20);
check('score in de tweede ronde wordt apart berekend', verwerkAntwoord(scoreSpeler, 2, true), 2);
check('gestopte speler behoudt score en krijgt 0 voor gemiste ronde', getTot({ r1: 20, r2: 0 }), 20);

let maximumscoreAfgewezen = false;
try {
  verwerkAntwoord(scoreSpeler, 1, true);
} catch (fout) {
  maximumscoreAfgewezen = fout instanceof RangeError;
}
check('score boven 20 in een ronde wordt geweigerd', maximumscoreAfgewezen, true);
check(
  'ongeldig rondennummer wordt geweigerd',
  wordtAfgewezen(() => verwerkAntwoord({ r1: 0, r2: 0 }, 3, true)),
  true,
);
check(
  'niet-boolean correctheidswaarde wordt geweigerd',
  wordtAfgewezen(() => verwerkAntwoord({ r1: 0, r2: 0 }, 1, 1)),
  true,
);
check(
  'ongeldige bestaande rondescore wordt geweigerd',
  wordtAfgewezen(() => verwerkAntwoord({ r1: 3, r2: 0 }, 1, false)),
  true,
);
check('ronde 1 blijft behouden wanneer ronde 2 wordt gescoord', scoreSpeler.r1, 20);
check('maximale totaalscore krijgt goud', medaille(getTot({ r1: 20, r2: 20 })), 'goud');

check('spel met 10 spelers is toegestaan', maakNieuwQuizspel(Array.from({ length: 10 }, (_, i) => `Speler ${i + 1}`)).spelers.length, 10);

let teWeinigSpelersAfgewezen = false;
try {
  maakNieuwQuizspel(['Alex']);
} catch (fout) {
  teWeinigSpelersAfgewezen = fout instanceof RangeError;
}
check('spel met minder dan 2 spelers wordt geweigerd', teWeinigSpelersAfgewezen, true);

let teVeelSpelersAfgewezen = false;
try {
  maakNieuwQuizspel(Array.from({ length: 11 }, (_, i) => `Speler ${i + 1}`));
} catch (fout) {
  teVeelSpelersAfgewezen = fout instanceof RangeError;
}
check('spel met meer dan 10 spelers wordt geweigerd', teVeelSpelersAfgewezen, true);
check(
  'dubbele spelersnamen worden geweigerd',
  wordtAfgewezen(() => maakNieuwQuizspel(['Alex', 'Alex'])),
  true,
);
check(
  'lege spelersnaam wordt geweigerd',
  wordtAfgewezen(() => maakNieuwQuizspel(['Alex', '   '])),
  true,
);
check(
  'spelersnaam wordt opgeschoond',
  maakNieuwQuizspel([' Alex ', 'Robin']).spelers[0].naam,
  'Alex',
);
check(
  'spelersnaam van precies 50 tekens is toegestaan',
  maakNieuwQuizspel(['Alex', 'R'.repeat(50)]).spelers[1].naam.length,
  50,
);

check(
  'spelersnaam langer dan 50 tekens wordt geweigerd',
  wordtAfgewezen(() => maakNieuwQuizspel(['Alex', 'R'.repeat(51)])),
  true,
);

if (fouten > 0) {
  process.exitCode = 1;
}
