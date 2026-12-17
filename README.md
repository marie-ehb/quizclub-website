# Quizclub-website: een oefenproject

> **Dit project is bewust slecht gemaakt.** Het is een oefening voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. Gebruik het niet als voorbeeld van goede code.

## Waarvoor dient deze repository?

Wie programmeert, begint zelden met een lege map. Meestal neem je een project over van iemand anders: met fouten, zonder tests, met uitleg die niet meer klopt. In deze oefening leer je zo'n project overnemen, en het klaarmaken voor een collega en voor een agent.

Daarom ontbreekt er veel, en staat er veel fout. Dat is de bedoeling. Er zijn geen tests. Alle code staat in één bestand. Er zitten fouten in de berekeningen en in de veiligheid. De uitleg van de vorige beheerder klopt niet meer. Wat er precies mis is, zoek je zelf: dat is de oefening.

Alle namen, scores en codes in dit project zijn verzonnen.

## Hoe gebruik je deze repository?

1. Maak een **fork** naar je eigen GitHub-account.
2. Werk in je fork, en volg de oefeningen van module 8 op Canvas.
3. Lever de URL van je fork in.

Stuur geen pull requests naar deze repository. Je werk blijft in je eigen fork.

---

# Website van de quizclub

*Hieronder staat de README van de vorige beheerder. Ze is niet meer helemaal juist.*

## Wat het project doet

- Dit is een website voor de quizclub. 
- Het toont de scores en resultaten van de laatste quizavond, het archief van alle avonden en een individuele log van elke speler.
- De main page toont de scores van elke speler van de laatste quizavond. Het toont de score van ronde 1, ronde 2 en de totaalscore van elke speler, wie een medaille heeft, wie geslaagd is, de winnaar en de gemiddelde score van de quizavond.
- Het archief toont een lijst met alle spelers, het aantal quizavonden waar ze aan hebben meegedaan en hun medailles.
- De spelers hebben een log van quizavonden waar ze aan hebben meegedaan, met de scores van de eerste ronde, tweede ronde en totaalscore.
- Op de individuele pagina staat er ook hun beste avond en de aantal medailles.
- Aan het project wordt een quizspel toegevoegd, die de quizavond simuleert. Deze kan door meerdere spelers op één computer in de browser gespeeld worden. 

## Het project starten

Typ in de terminal van deze map:

```bash
npm install
cp .env.example .env
```

Vul vervolgens de site code (de code staat in NOTES.txt) in het bestand .env, na 'SITE_CODE='. 

Start de server met het volgende commando:

```bash
node --env-file=.env app.js
```

Open daarna `http://localhost:3000` in je browser om de website te bereiken.

## De tests uitvoeren

De tests uitvoeren:

```bash
node test.js
```

## De bestanden
Boomstructuur van de folders en bestanden:

└─ quizclub-website/
   ├─ data/
   │  ├─ questions.json   
   │  ├─ scores.json
   │  └─ uitslagen.csv
   ├─ docs/
   │  └─ beslissingen/ 
   │     ├─ 0001-gemiste-ronde.md
   │     ├─ 0002-speler-pagina.md
   ├─ extra/
   │  └─ thema-winter/
   │     ├─ README.md
   │     └─ winter.css
   ├─ public/
   │  └─ style.css
   │  └─ winter.css
   ├─ tests/
   │  └─ test.js
   ├─ .env.example
   ├─ AGENTS.md   
   ├─ app.js
   ├─ LICENSE
   ├─ NOTES.txt
   ├─ package.json
   ├─ quiz.js   
   ├─ README.md
   └─ stats.js

## De regels van de quiz

- De quiz heeft twee rondes. Een speler haalt in elke ronde 0 tot 20 punten.
- Het totaal van een speler is de som van de twee rondes: 0 tot 40 punten.
- Een speler is geslaagd met een totaal van minstens 20 punten.
- Het gemiddelde van de scores zijn alle totalen gedeeld door het aantal spelers
- een gemiste ronde telt als 0 punten.
- Een speler krijgt een gouden medaille vanaf 35 punten, zilver vanaf 30 punten, en brons vanaf 25 punten.
- De winnaar is de speler met het hoogste totaal. Bij een gelijk totaal wint de hoogste score in ronde 2. Is dat ook gelijk, dan is het de eerste speler in de lijst.
- De volgende regels gaan over het quizspel. Minimaal 2 en maximaal 10 spelers kunnen samen in een browser spelen.
- Een ronde bestaat uit 10 vragen, elk met 2 punten. De 10 vragen behoren tot dezelfde categorie. Elke vraag heeft vier keuzes waarvan een het juiste antwoord is. Enkel volledige punten per vraag worden gegeven als het antwoord juist is.
- Een aparte scorebord wordt gemaakt voor de quizspel. Deze verdwijnt als een nieuw quizspel wordt aangemaakt. De scorebord werkt hetzelfde als de scorebord voor de quizavond.
- Bij een gelijke stand gelden dezelfde regels als bij de quizavond. Een speler die stopt zal de laatste score behouden die hij/zij had. Hij/zij mag niet verder spelen als er een volgende ronde is.
- Voor de rest gelden dezelfde regels als bij de quizavond.
- De quizspel start je door op 'Quizspel' te klikken.

## AI-gebruik
- De volgende berekeningen uit `app.js` werden verplaats naar `stats.js`: Het totaal van een speler, de medaille, de winnaar, het aantal geslaagden en het gemiddelde. doStuff en de code in de commentaar werd verwijderd.
- De tests werden geschreven met behulp van AI.
- `stats.js` werd aangepast zodat alle tests slaagden.
- Een commit werd gemaakt met de commit-message 'Fix the medal and average rules" -m "AI: GitHub Copilot fixed stats.js. Checked: all tests pass, diff read.'
- Een feature werd geschreven door AI waar het aantal medailles en beste quizavond werd getoond op de spelerspagina. Tests werden ook hiervoor geschreven door AI.
- AI implementeerde de winterthema in de website. Het veranderde ook een score in `scores.json`. Daarom werd een comment in `README.md` die dat aanvraagde verwijderd. `AGENTS.md` werd aangepast.
- De volgende punten gaan over een quizspel die volledig met AI werd gemaakt. Elke punt stelt een prompt voor.
- Een function werd in `quiz.js` aangemaakt die een nieuwe quizspel aanmaakt en de data tijdelijk in een spelobject bewaart. Deze werd geimplementeerd in `app.js`. Tests werden hiervoor gemaakt.
- Een vraagbestaand met 250 vragen en 5 categorieen werd gegenereerd.
- Functions werden gecreeerd in `quiz.js` voor het spelverloop en routes werden toegevoegd aan `app.js`.
- De scoreberekening is geïmplementeerd. De logica staat in `quiz.js` en `stats.js`, met koppelingen in `app.js`. Tests werden toegevoegd.
- Laatste servervalidaties werden toegevoegd.
- De laatste tests werden toegevoegd aan het project