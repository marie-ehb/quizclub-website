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

website voor de quizclub. toont de scores van de laatste quizavond en het archief van alle avonden.

## starten

```
npm install
cp .env.example .env
```

zet daarna de code van de club in .env, achter SITE_CODE= (de code staat in NOTES.txt). start dan de server:

```
node --env-file=.env app.js
```

ga dan naar http://localhost:3000

## regels van de quiz

- 2 rondes, elke ronde 0 tot en met 20 punten
- totaal = ronde 1 + ronde 2
- geslaagd met een totaal van minstens 20
- gemiddelde = alle totalen samen, gedeeld door het aantal spelers
- een gemiste ronde telt als 0
- medailles: goud vanaf 35, zilver vanaf 30, brons vanaf 25
- winnaar = hoogste totaal. bij een gelijk totaal wint de hoogste score in ronde 2. is dat ook gelijk, dan de eerste in de lijst

## publiceren

ga naar /admin/publiceer, dan gaat de uitslag naar de website van de club. de code staat in .env.

## todo

zie NOTES.txt
