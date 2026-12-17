export function getTot(p) {
  return (p.r1 ?? 0) + (p.r2 ?? 0);
}

export function medaille(t) {
  if (t >= 35) {
    return 'goud';
  } else if (t >= 30) {
    return 'zilver';
  } else if (t >= 25) {
    return 'brons';
  }
  return '';
}

export function isGeslaagd(p) {
  return getTot(p) >= 20;
}

export function winnaar(lijst) {
  let w = lijst[0];
  for (let i = 0; i < lijst.length; i++) {
    let x = getTot(lijst[i]);
    let wTotaal = getTot(w);
    let ronde2 = lijst[i].r2 ?? 0;
    let wRonde2 = w.r2 ?? 0;
    if (x > wTotaal || (x === wTotaal && ronde2 > wRonde2)) {
      w = lijst[i];
    }
  }
  return w;
}

export function aantalGeslaagden(lijst) {
  let geslaagd = 0;
  for (let i = 0; i < lijst.length; i++) {
    if (isGeslaagd(lijst[i])) geslaagd++;
  }
  return geslaagd;
}

export function gemiddelde(lijst) {
  let s = 0;
  for (let i = 0; i < lijst.length; i++) {
    s = s + getTot(lijst[i]);
  }
  return s / lijst.length;
}

export function spelerStatistieken(lijst, naam) {
  let besteAvond = null;
  let aantalMedailles = 0;

  for (let i = 0; i < lijst.length; i++) {
    let avond = lijst[i];
    if (avond.naam !== naam) continue;

    if (medaille(getTot(avond))) aantalMedailles++;

    if (
      besteAvond === null ||
      getTot(avond) > getTot(besteAvond) ||
      (getTot(avond) === getTot(besteAvond) && (avond.r2 ?? 0) > (besteAvond.r2 ?? 0))
    ) {
      besteAvond = avond;
    }
  }

  return { besteAvond, aantalMedailles };
}
