// quizclub website
// alles staat hier, dan moet je niet zoeken
import http from 'http';
import fs from 'fs';
import { getTot, medaille, winnaar, aantalGeslaagden, gemiddelde, spelerStatistieken } from './stats.js';
import { maakNieuwQuizspel } from './quiz.js';

const SITE_CODE = process.env.SITE_CODE;
if (!SITE_CODE) {
  console.log('SITE_CODE ontbreekt!! zie README');
  process.exit(1);
}

let data = JSON.parse(fs.readFileSync('data/scores.json', 'utf8'));
console.log('data geladen', data.length);

let quizspel = null;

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
    '<nav><a href="/">Laatste quizavond</a> <a href="/archief">Archief</a></nav>';
}

function voet() {
  return '<footer>Quizclub - Released under the MIT License.Copyright (c) 2026 Dimatri Godunov. See the LICENSE file for the full text.</footer></body></html>';
}

const server = http.createServer(function (req, res) {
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
