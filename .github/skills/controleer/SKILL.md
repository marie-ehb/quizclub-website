---
name: controleer
description: Controleert de wijzigingen sinds de laatste commit, voor de gebruiker een commit maakt. Verandert niets.
disable-model-invocation: true
---

# De wijzigingen controleren

Verander geen bestanden. Maak geen commit.

1. Voer `git status --short` en `git diff` uit.
2. Staat er een map tests? Voer dan de tests uit.
3. Lees README.md en AGENTS.md. Kijk of de wijzigingen de regels en de
   afspraken volgen.

Geef je antwoord in deze vorm:

- Per gewijzigd bestand: wat er veranderde, in één zin.
- Nieuwe bestanden die niet in git diff staan, of "geen".
- Tests: geslaagd, gefaald, of "geen tests".
- Regels of afspraken die niet gevolgd zijn, of "geen".
- Op de laatste regel: "Klaar voor een commit" of "Nog niet klaar", met de reden.