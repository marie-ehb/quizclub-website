---
name: quiz-maken
description: Creëer tien vragen over een onderwerp, in de vorm van een ronde van een quizspel. Bewaart ze in /quizzen/{onderwerp}.json.
disable-model-invocation: true
---

# Een quizspel aanmaken

1. De quiz komt in /quizzen/{onderwerp}.json.
2. Ze is opgeslagen in een .json bestand met 10 vragen per categorie. De vragen zijn gesorteerd van makkelijk naar moeilijk en bevatten thema's over België en de wereld. (zoals in questions.json).
3. Als /wikipedia/{onderwerp} bestaat, haal de vragen enkel uit de tekst. Creëer geen vragen rond de licensie Creative Commons (laatate paragraaf).
4. Verander geen andere bestanden. Maak geen commit. Zeg in je antwoord welke tools je gebruikte.