// quizclub website
// alles staat hier, dan moet je niet zoeken
import http from 'http';
import fs from 'fs';
import { getTot, medaille, isGeslaagd, winnaar, aantalGeslaagden, gemiddelde, spelerStatistieken } from './stats.js';
import { maakNieuwQuizspel, verwerkAntwoord } from './quiz.js';

const SITE_CODE = process.env.SITE_CODE;
if (!SITE_CODE) {
  console.log('SITE_CODE ontbreekt!! zie README');
  process.exit(1);
}

let data = JSON.parse(fs.readFileSync('data/scores.json', 'utf8'));
console.log('data geladen', data.length);

let quizspel = null;
const quizvragen = JSON.parse(fs.readFileSync('data/questions.json', 'utf8'));

function escapeHtml(waarde) {
  return String(waarde)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function leesPost(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (stuk) => {
      body += stuk;
      if (body.length > 10000) {
        req.destroy();
        reject(new Error('Te veel gegevens verstuurd.'));
      }
    });
    req.on('end', () => resolve(new URLSearchParams(body)));
    req.on('error', reject);
  });
}

function verwissel(lijst) {
  let res = lijst.slice();
  for (let i = res.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [res[i], res[j]] = [res[j], res[i]];
  }
  return res;
}

function kiesRondeVragen(categorie) {
  let geselecteerd = [];
  for (let moeilijkheid = 1; moeilijkheid <= 5; moeilijkheid++) {
    let vragen = quizvragen.filter((vraag) =>
      vraag.categorie === categorie && vraag.moeilijkheid === moeilijkheid
    );
    geselecteerd = geselecteerd.concat(verwissel(vragen).slice(0, 2));
  }
  return geselecteerd;
}

function startRonde(ronde) {
  let categorieen = [...new Set(quizvragen.map((vraag) => vraag.categorie))];
  let vorigeCategorie = quizspel.categorieen[1];
  let beschikbareCategorieen = ronde === 1
    ? categorieen
    : categorieen.filter((categorie) => categorie !== vorigeCategorie);
  let categorie = verwissel(beschikbareCategorieen)[0];

  quizspel.categorieen[ronde] = categorie;
  quizspel.vragenPerRonde[ronde] = kiesRondeVragen(categorie);
  quizspel.ronde = ronde;
  quizspel.vraagIndex = 0;
  quizspel.spelerIndex = eersteActieveSpelerIndex();
  quizspel.huidigVraag = quizspel.vragenPerRonde[ronde][0] ?? null;
}

function eersteActieveSpelerIndex() {
  return quizspel.spelers.findIndex((speler) => !speler.gestopt);
}

function volgendeActieveSpelerIndex(vanaf) {
  for (let i = vanaf; i < quizspel.spelers.length; i++) {
    if (!quizspel.spelers[i].gestopt) return i;
  }
  return -1;
}

function scorebordHtml() {
  let html = kop('Quizscorebord');
  html += '<h1>Scorebord quizspel</h1>';
  html += '<p>Ronde ' + quizspel.ronde + '</p>';
  html += '<table><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th><th>Geslaagd</th><th>Status</th></tr>';
  for (const speler of quizspel.spelers) {
    let totaal = getTot(speler);
    let scoreDefinitief = speler.gestopt || !quizspel.spelBezig;
    html += '<tr><td>' + escapeHtml(speler.naam) + '</td><td>' + speler.r1 +
      '</td><td>' + speler.r2 + '</td><td>' + totaal +
      '</td><td>' + escapeHtml(medaille(totaal)) +
      '</td><td>' + (scoreDefinitief ? (isGeslaagd(speler) ? 'Ja' : 'Nee') : 'Nog te bepalen') +
      '</td><td>' + (speler.gestopt ? 'Gestopt' : 'Actief') + '</td></tr>';
  }
  html += '</table>';
  if (quizspel.ronde === 1) {
    html += '<form method="post" action="/quiz/volgende-ronde"><button type="submit">Naar ronde 2</button></form>';
  } else {
    let winnaarSpeler = winnaar(quizspel.spelers);
    html += '<p class="winnaar">Winnaar: ' + escapeHtml(winnaarSpeler.naam) +
      ' (' + getTot(winnaarSpeler) + ' punten)</p>';
    html += '<p>Gemiddelde: ' + gemiddelde(quizspel.spelers) + '</p>';
  }
  html += '<form method="post" action="/quiz/nieuw"><button type="submit">Nieuw quizspel</button></form>';
  html += voet();
  return html;
}

function leesArchief() {
  let tekst = fs.readFileSync('data/uitslagen.csv', 'utf8');
  let regels = tekst.split('\n');
  let res = [];
  for (let i = 1; i < regels.length; i++) {
    let d = regels[i].split(',');
    if (d.length < 4) continue;
    res.push({ datum: d[0], naam: d[1], r1: Number(d[2]), r2: Number(d[3]) });
  }
  return res;
}

function kop(titel) {
  return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>' + titel +
    '</title><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/winter.css"></head><body>' +
    '<nav><a href="/">Laatste quizavond</a> <a href="/archief">Archief</a> <a href="/quiz">Quizspel</a></nav>';
}

function voet() {
  return '<footer>Quizclub - Released under the MIT License.Copyright (c) 2026 Dimatri Godunov. See the LICENSE file for the full text.</footer></body></html>';
}

const server = http.createServer(async function (req, res) {
  console.log(req.url);
  let url = new URL(req.url, 'http://localhost');

  if (url.pathname == '/') {
    let html = kop('Quizavond december');
    html += '<h1>Quizavond december</h1>';
    html += '<table><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th></tr>';
    for (let i = 0; i < data.length; i++) {
      let p = data[i];
      let r1 = p.r1 ?? 0;
      let r2 = p.r2 ?? 0;
      let t = getTot(p);
      let kleur = t >= 20 ? 'groen' : 'rood';
      html += '<tr class="' + kleur + '"><td>' + p.naam + '</td><td>' + r1 + '</td><td>' + r2 +
        '</td><td>' + t + '</td><td>' + medaille(t) + '</td></tr>';
    }
    html += '</table>';
    let w = winnaar(data);
    html += '<p class="winnaar">Winnaar: ' + w.naam + ' (' + getTot(w) + ')</p>';
    html += '<p>Geslaagd: ' + aantalGeslaagden(data) + ' van 8</p>';
    html += '<p>Gemiddelde: ' + gemiddelde(data) + '</p>';
    html += voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/quiz') {
    let html = kop('Nieuw quizspel');
    html += '<h1>Nieuw quizspel</h1>';
    html += '<p>Voer tussen 2 en 10 unieke spelersnamen in.</p>';
    html += '<form method="post" action="/quiz/start">';
    for (let i = 1; i <= 10; i++) {
      html += '<label>Speler ' + i + ': <input type="text" name="speler' + i + '" maxlength="50"></label><br>';
    }
    html += '<button type="submit">Start quizspel</button></form>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/quiz/start' && req.method == 'POST') {
    try {
      let velden = await leesPost(req);
      let namen = [];
      for (let i = 1; i <= 10; i++) {
        let naam = (velden.get('speler' + i) ?? '').trim();
        if (naam) namen.push(naam);
      }
      quizspel = maakNieuwQuizspel(namen);
      startRonde(1);
      res.writeHead(303, { Location: '/quiz/vraag' });
      res.end();
    } catch (fout) {
      let html = kop('Quizspel');
      html += '<h1>Quizspel starten mislukt</h1><p>' + escapeHtml(fout.message) + '</p>';
      html += '<p><a href="/quiz">Terug naar de spelerslijst</a></p>' + voet();
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    }
  } else if (url.pathname == '/quiz/vraag') {
    if (!quizspel || quizspel.huidigVraag === null) {
      res.writeHead(303, { Location: '/quiz/scorebord' });
      res.end();
    } else {
      let speler = quizspel.spelers[quizspel.spelerIndex];
      if (!speler || speler.gestopt) {
        let volgende = volgendeActieveSpelerIndex(quizspel.spelerIndex + 1);
        if (volgende === -1) {
          quizspel.huidigVraag = null;
          if (quizspel.ronde === 2) quizspel.spelBezig = false;
          res.writeHead(303, { Location: '/quiz/scorebord' });
        } else {
          quizspel.spelerIndex = volgende;
          res.writeHead(303, { Location: '/quiz/vraag' });
        }
        res.end();
      } else {
        let vraag = quizspel.huidigVraag;
        let html = kop('Ronde ' + quizspel.ronde);
        html += '<h1>Ronde ' + quizspel.ronde + ' - ' +
          escapeHtml(quizspel.categorieen[quizspel.ronde]) + '</h1>';
        html += '<p>Vraag ' + (quizspel.vraagIndex + 1) + ' van 10</p>';
        html += '<p><strong>' + escapeHtml(speler.naam) + '</strong>, kies een antwoord:</p>';
        html += '<h2>' + escapeHtml(vraag.vraag) + '</h2>';
        html += '<form method="post" action="/quiz/antwoord">';
        html += '<input type="hidden" name="spelerIndex" value="' + quizspel.spelerIndex + '">';
        for (let i = 0; i < vraag.keuzes.length; i++) {
          html += '<label><input type="radio" name="antwoord" value="' + i + '" required> ' +
            escapeHtml(vraag.keuzes[i]) + '</label><br>';
        }
        html += '<button type="submit">Antwoord geven</button></form>';
        html += '<form method="post" action="/quiz/stop">';
        html += '<input type="hidden" name="spelerIndex" value="' + quizspel.spelerIndex + '">';
        html += '<button type="submit">Ik stop</button></form>' + voet();
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      }
    }
  } else if (url.pathname == '/quiz/antwoord' && req.method == 'POST') {
    if (!quizspel || quizspel.huidigVraag === null) {
      res.writeHead(303, { Location: '/quiz/scorebord' });
      res.end();
    } else {
      try {
        let velden = await leesPost(req);
        let spelerIndex = Number(velden.get('spelerIndex'));
        let antwoord = Number(velden.get('antwoord'));
        if (spelerIndex !== quizspel.spelerIndex) throw new Error('Dit antwoord is niet aan de beurtige speler.');
        if (!Number.isInteger(antwoord) || antwoord < 0 || antwoord >= 4) throw new Error('Ongeldig antwoord.');
        let speler = quizspel.spelers[spelerIndex];
        if (speler.gestopt) throw new Error('Deze speler is gestopt.');

        verwerkAntwoord(speler, quizspel.ronde, antwoord === quizspel.huidigVraag.juist);

        let volgende = volgendeActieveSpelerIndex(spelerIndex + 1);
        if (volgende !== -1) {
          quizspel.spelerIndex = volgende;
        } else {
          quizspel.vraagIndex++;
          let volgendeVragen = quizspel.vragenPerRonde[quizspel.ronde];
          if (quizspel.vraagIndex < 10) {
            quizspel.huidigVraag = volgendeVragen[quizspel.vraagIndex];
            quizspel.spelerIndex = eersteActieveSpelerIndex();
          } else {
            quizspel.huidigVraag = null;
            if (quizspel.ronde === 2) quizspel.spelBezig = false;
          }
        }

        res.writeHead(303, { Location: quizspel.huidigVraag ? '/quiz/vraag' : '/quiz/scorebord' });
        res.end();
      } catch (fout) {
        let html = kop('Antwoord geweigerd');
        html += '<h1>Antwoord geweigerd</h1><p>' + escapeHtml(fout.message) + '</p>';
        html += '<p><a href="/quiz/vraag">Terug naar de vraag</a></p>' + voet();
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      }
    }
  } else if (url.pathname == '/quiz/stop' && req.method == 'POST') {
    if (!quizspel) {
      res.writeHead(303, { Location: '/quiz' });
      res.end();
    } else {
      try {
        let velden = await leesPost(req);
        let spelerIndex = Number(velden.get('spelerIndex'));
        if (spelerIndex !== quizspel.spelerIndex) throw new Error('Alleen de speler aan beurt kan stoppen.');
        quizspel.spelers[spelerIndex].gestopt = true;

        let volgende = volgendeActieveSpelerIndex(spelerIndex + 1);
        if (volgende !== -1) {
          quizspel.spelerIndex = volgende;
        } else {
          quizspel.vraagIndex++;
          let volgendeVragen = quizspel.vragenPerRonde[quizspel.ronde];
          if (quizspel.vraagIndex < 10) {
            quizspel.huidigVraag = volgendeVragen[quizspel.vraagIndex];
            quizspel.spelerIndex = eersteActieveSpelerIndex();
          } else {
            quizspel.huidigVraag = null;
            if (quizspel.ronde === 2) quizspel.spelBezig = false;
          }
        }
        res.writeHead(303, { Location: quizspel.huidigVraag ? '/quiz/vraag' : '/quiz/scorebord' });
        res.end();
      } catch (fout) {
        let html = kop('Stoppen geweigerd');
        html += '<h1>Stoppen geweigerd</h1><p>' + escapeHtml(fout.message) + '</p>';
        html += '<p><a href="/quiz/vraag">Terug</a></p>' + voet();
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      }
    }
  } else if (url.pathname == '/quiz/scorebord') {
    if (!quizspel) {
      res.writeHead(303, { Location: '/quiz' });
      res.end();
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(scorebordHtml());
    }
  } else if (url.pathname == '/quiz/volgende-ronde' && req.method == 'POST') {
    if (!quizspel || quizspel.ronde !== 1) {
      res.writeHead(303, { Location: '/quiz/scorebord' });
      res.end();
    } else {
      startRonde(2);
      res.writeHead(303, { Location: '/quiz/vraag' });
      res.end();
    }
  } else if (url.pathname == '/quiz/nieuw' && req.method == 'POST') {
    quizspel = null;
    res.writeHead(303, { Location: '/quiz' });
    res.end();
  } else if (url.pathname == '/archief') {
    let arch = leesArchief();
    let spelers = {};
    for (let i = 0; i < arch.length; i++) {
      let r = arch[i];
      if (!spelers[r.naam]) spelers[r.naam] = { avonden: 0, goud: 0 };
      spelers[r.naam].avonden++;
      if (medaille(getTot(r)) == 'goud') spelers[r.naam].goud++;
    }
    let namen = Object.keys(spelers).sort();
    let html = kop('Archief');
    html += '<h1>Archief sinds 2017</h1><table><tr><th>Speler</th><th>Quizavonden</th><th>Goud</th></tr>';
    for (let i = 0; i < namen.length; i++) {
      let n = namen[i];
      html += '<tr><td><a href="/speler?naam=' + n + '">' + n + '</a></td><td>' + spelers[n].avonden +
        '</td><td>' + spelers[n].goud + '</td></tr>';
    }
    html += '</table>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/speler') {
    let naam = url.searchParams.get('naam');
    let arch = leesArchief();
    let statistieken = spelerStatistieken(arch, naam);
    let html = kop('Speler');
    html += '<h1>Resultaten van ' + naam + '</h1>';
    if (statistieken.besteAvond === null) {
      html += '<p>Beste avond: geen resultaten</p><p>Aantal medailles: 0</p>';
      html += '<table><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
      html += '<tr><td colspan="4">Geen resultaten gevonden.</td></tr></table>';
    } else {
      let besteAvond = statistieken.besteAvond;
      html += '<p>Beste avond: ' + besteAvond.datum + ' (' + getTot(besteAvond) + ' punten)</p>';
      html += '<p>Aantal medailles: ' + statistieken.aantalMedailles + '</p>';
      html += '<table><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
      for (let i = 0; i < arch.length; i++) {
        if (arch[i].naam == naam) {
          let t = getTot(arch[i]);
          html += '<tr><td>' + arch[i].datum + '</td><td>' + arch[i].r1 + '</td><td>' + arch[i].r2 + '</td><td>' + t + '</td></tr>';
        }
      }
      html += '</table>';
    }
    html += voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/admin/publiceer') {
    console.log('publiceren met code ' + SITE_CODE);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(kop('Publiceren') + '<p>Uitslag verstuurd naar de website van de club.</p>' + voet());
  } else if (url.pathname == '/style.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/style.css'));
  } else if (url.pathname == '/winter.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/winter.css'));
  } else {
    res.writeHead(404);
    res.end('niet gevonden');
  }
});

server.listen(3000);
console.log('server draait, code ' + SITE_CODE);
