export function getTot(p) {
  return p.r1 + p.r2;
}

export function medaille(t) {
  if (t > 35) {
    return 'goud';
  } else if (t >= 30) {
    return 'zilver';
  } else if (t >= 25) {
    return 'brons';
  }
  return '';
}

export function winnaar(lijst) {
  let w = lijst[0];
  for (let i = 0; i < lijst.length; i++) {
    let x = lijst[i].r1 + lijst[i].r2;
    if (x > w.r1 + w.r2) {
      w = lijst[i];
    }
  }
  return w;
}

export function aantalGeslaagden(lijst) {
  let geslaagd = 0;
  for (let i = 0; i < lijst.length; i++) {
    if (lijst[i].r1 + lijst[i].r2 >= 20) geslaagd++;
  }
  return geslaagd;
}

export function gemiddelde(lijst) {
  let s = 0;
  for (let i = 0; i < lijst.length; i++) {
    s = s + lijst[i].r1 + lijst[i].r2;
  }
  return s / 8;
}
