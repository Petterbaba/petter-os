import type {
  Exercise,
  WeeklyVolume,
  Workout,
  WorkoutExercise,
  WorkoutSet,
} from "./types";
import { mandagFor, parseIsoDato, skiftDager } from "./dato";
import { formatKg, formatTall, isoUkenummer } from "./format";
import { formatKlokke, varighetMinutter } from "./matlaging";

// Ren logikk for trening (maal.ts-/matlaging.ts-presedensen): ingen
// Supabase, ingen React. e1RM, dobbel progresjon, uke i syklusen,
// deload og volum er AVLEDET her og lagres aldri (docs/trening.md).

// Øvelsens måletype – samme sett som check-constrainten i trenings-
// migrasjonen. Avgjør hvilke settfelt som er påkrevd og hvordan
// progresjonen regnes:
//   vekt_reps – kg × reps · reps – kroppsvekt · assistert – hjelpevekt
//   (mer kg = lettere) · tid – sekunder · distanse_tid – meter + sekunder
export const MAALETYPER = [
  "vekt_reps",
  "reps",
  "assistert",
  "tid",
  "distanse_tid",
] as const;

export type Maaletype = (typeof MAALETYPER)[number];

export function erMaaletype(verdi: string): verdi is Maaletype {
  return (MAALETYPER as readonly string[]).includes(verdi);
}

export const UTSTYR = [
  "stang",
  "manualer",
  "kabel",
  "maskin",
  "kroppsvekt",
  "annet",
] as const;

export type Utstyr = (typeof UTSTYR)[number];

export function erUtstyr(verdi: string): verdi is Utstyr {
  return (UTSTYR as readonly string[]).includes(verdi);
}

// Standard økningssteg ved dobbel progresjon når øvelsen ikke har sitt
// eget (exercises.increment_kg). Kroppsvekt og annet har ingen vektsteg.
const STANDARD_OKNING_KG: Record<Utstyr, number | null> = {
  stang: 2.5,
  manualer: 2,
  kabel: 2.5,
  maskin: 5,
  kroppsvekt: null,
  annet: null,
};

export function okningKg(
  ovelse: Pick<Exercise, "incrementKg" | "equipment">,
): number | null {
  return ovelse.incrementKg ?? STANDARD_OKNING_KG[ovelse.equipment];
}

// Pundkonvertering gir tall som 36.287…; summer og forslag rundes til to
// desimaler så flyttallsstøy (0,1 + 0,2) aldri når UI-et.
function runde2(verdi: number): number {
  return Math.round(verdi * 100) / 100;
}

// Estimert 1RM etter Epley – samme formel som Gravitus, så importerte og
// nye tall er sammenlignbare. Ingen spesialregel for 1 rep (Gravitus har
// ingen heller).
export function e1rm(kg: number, reps: number): number {
  return kg * (1 + reps / 30);
}

// Forslag til neste økt for én øvelse. vektKg null = ingen vekt å foreslå
// (kroppsvekt); okning = toppen av rep-spennet er nådd.
export type Vektforslag = {
  vektKg: number | null;
  okning: boolean;
};

// Dobbel progresjon: se på forrige økts sett for øvelsen. Arbeidsvekten
// er den tyngste vekten (for assistert: minst hjelp), og bare settene på
// arbeidsvekten teller – oppvarmings- og dropsett påvirker derfor aldri
// forslaget. Når ALLE arbeidssettene når repMax, foreslås ett steg opp
// (assistert: ett steg mindre hjelp, aldri under 0). null = ingen regel
// (tid/distanse, intet rep-mål eller ingen sett å bygge på).
export function dobbelProgresjon(
  forrigeSett: WorkoutSet[],
  ovelse: Pick<Exercise, "measure" | "incrementKg" | "equipment">,
  repMax: number | null,
): Vektforslag | null {
  if (repMax === null) {
    return null;
  }

  if (ovelse.measure === "reps") {
    const repsSett = forrigeSett.filter((sett) => sett.reps !== null);
    if (repsSett.length === 0) {
      return null;
    }
    // Ved toppen foreslår UI-et «legg på vekt» eller flere reps.
    return {
      vektKg: null,
      okning: repsSett.every((sett) => (sett.reps ?? 0) >= repMax),
    };
  }

  if (ovelse.measure !== "vekt_reps" && ovelse.measure !== "assistert") {
    return null;
  }

  const vektsett = forrigeSett.filter(
    (sett): sett is WorkoutSet & { weightKg: number; reps: number } =>
      sett.weightKg !== null && sett.reps !== null,
  );
  if (vektsett.length === 0) {
    return null;
  }

  const assistert = ovelse.measure === "assistert";
  const vekter = vektsett.map((sett) => sett.weightKg);
  const arbeidsvekt = assistert ? Math.min(...vekter) : Math.max(...vekter);
  const naadd = vektsett
    .filter((sett) => sett.weightKg === arbeidsvekt)
    .every((sett) => sett.reps >= repMax);

  if (!naadd) {
    return { vektKg: arbeidsvekt, okning: false };
  }

  // Uten økningssteg (kroppsvekt/annet uten eget steg) står vekten, men
  // okning signaliserer fortsatt at toppen er nådd.
  const steg = okningKg(ovelse);
  if (steg === null) {
    return { vektKg: arbeidsvekt, okning: true };
  }
  return {
    vektKg: assistert
      ? Math.max(0, runde2(arbeidsvekt - steg))
      : runde2(arbeidsvekt + steg),
    okning: true,
  };
}

// --- Syklus og deload --------------------------------------------------------

// Hvor i programmet en dato ligger. Ukene er kalenderuker (mandag–søndag)
// regnet fra mandagen i startuken, så ukestripen og «uke X av N» alltid
// følger hverandre selv om programmet startet midt i en uke.
export type Syklusposisjon = {
  uke: number; // 1 … cycleWeeks
  syklus: number; // 1, 2, … (programmet kan dekke flere sykluser)
  deload: boolean;
};

export function syklusposisjon(
  program: { startsOn: string; cycleWeeks: number; deloadWeek: number | null },
  dato: string,
): Syklusposisjon | null {
  if (dato < program.startsOn) {
    return null;
  }
  // Math.round tåler sommertidsskiftet (en «dag» på 23 eller 25 timer).
  const dager = Math.round(
    (parseIsoDato(mandagFor(dato)).getTime() -
      parseIsoDato(mandagFor(program.startsOn)).getTime()) /
      86_400_000,
  );
  const ukerSiden = Math.floor(dager / 7);
  const uke = (ukerSiden % program.cycleWeeks) + 1;
  return {
    uke,
    syklus: Math.floor(ukerSiden / program.cycleWeeks) + 1,
    deload: uke === program.deloadWeek,
  };
}

// Deload-regelen (brukerens program, okt. 2026): halve sett rundet opp og
// RPE 6–7. Ligger her, ikke per uke i databasen.
export const DELOAD_RPE = { min: 6, max: 7 } as const;

export function deloadSett(sett: number): number {
  return Math.ceil(sett / 2);
}

// --- Økter og volum ----------------------------------------------------------

// Øktens varighet i hele minutter. null når økta pågår, og når start og
// slutt er like – importerte Gravitus-økter uten varighet får
// ended_at = started_at og skal vise «ukjent», ikke «1 min».
export function oktVarighetMin(
  startedAt: string,
  endedAt: string | null,
): number | null {
  if (endedAt === null || Date.parse(endedAt) <= Date.parse(startedAt)) {
    return null;
  }
  return varighetMinutter(startedAt, endedAt);
}

// Volum (kg × reps) for én øvelse i én økt. Bare vekt_reps teller:
// hjelpevekt er ikke løftet vekt, og kroppsvekt er ikke registrert.
export function ovelsesvolum(ovelse: WorkoutExercise): number {
  if (ovelse.exercise.measure !== "vekt_reps") {
    return 0;
  }
  return ovelse.sets.reduce(
    (sum, sett) => sum + (sett.weightKg ?? 0) * (sett.reps ?? 0),
    0,
  );
}

// Volum per kalenderuke for de `antallUker` ukene som slutter med uken
// til `iDag`. Uker uten økter er med som 0 – et opphold skal synes.
export function ukevolum(
  okter: Workout[],
  iDag: string,
  antallUker: number,
): WeeklyVolume[] {
  const sisteMandag = mandagFor(iDag);
  const mandager = Array.from({ length: antallUker }, (_, i) =>
    skiftDager(sisteMandag, -7 * (antallUker - 1 - i)),
  );
  const perUke = new Map<string, number>(mandager.map((m) => [m, 0]));

  for (const okt of okter) {
    const mandag = mandagFor(okt.performedOn);
    const sum = perUke.get(mandag);
    if (sum === undefined) {
      continue;
    }
    perUke.set(
      mandag,
      sum + okt.exercises.reduce((s, ovelse) => s + ovelsesvolum(ovelse), 0),
    );
  }

  return mandager.map((mandag) => ({
    week: `Uke ${isoUkenummer(parseIsoDato(mandag))}`,
    volumeKg: Math.round(perUke.get(mandag) ?? 0),
  }));
}

// Øktas beste sett for én øvelse (oppsummeringer og «forrige»):
// vekt_reps – høyest e1RM · reps – flest reps · assistert – minst hjelp,
// så flest reps · tid – lengst · distanse_tid – lengst distanse.
export function besteSett(ovelse: WorkoutExercise): WorkoutSet | null {
  let beste: WorkoutSet | null = null;
  for (const sett of ovelse.sets) {
    if (beste === null || erBedre(sett, beste, ovelse.exercise.measure)) {
      beste = sett;
    }
  }
  return beste;
}

function erBedre(a: WorkoutSet, b: WorkoutSet, maaletype: Maaletype): boolean {
  switch (maaletype) {
    case "vekt_reps":
      return e1rm(a.weightKg ?? 0, a.reps ?? 0) > e1rm(b.weightKg ?? 0, b.reps ?? 0);
    case "reps":
      return (a.reps ?? 0) > (b.reps ?? 0);
    case "assistert": {
      const vektA = a.weightKg ?? 0;
      const vektB = b.weightKg ?? 0;
      return vektA < vektB || (vektA === vektB && (a.reps ?? 0) > (b.reps ?? 0));
    }
    case "tid":
      return (a.seconds ?? 0) > (b.seconds ?? 0);
    case "distanse_tid":
      return (a.distanceM ?? 0) > (b.distanceM ?? 0);
  }
}

// «45 s» under ett minutt, ellers klokkeformat («01:30»).
function formatSekunder(sekunder: number): string {
  return sekunder < 60 ? `${sekunder} s` : formatKlokke(sekunder);
}

// Ett sett som tekst etter måletypen: «100 kg × 5», «12 reps»,
// «8 reps · 20 kg hjelp», «45 s», «5 km · 25:00».
export function formatSett(sett: WorkoutSet, maaletype: Maaletype): string {
  switch (maaletype) {
    case "vekt_reps":
      return `${formatKg(sett.weightKg ?? 0)} × ${sett.reps ?? 0}`;
    case "reps":
      return `${sett.reps ?? 0} reps`;
    case "assistert":
      return `${sett.reps ?? 0} reps · ${formatKg(sett.weightKg ?? 0)} hjelp`;
    case "tid":
      return formatSekunder(sett.seconds ?? 0);
    case "distanse_tid": {
      const km = `${formatTall((sett.distanceM ?? 0) / 1000)} km`;
      return sett.seconds === null ? km : `${km} · ${formatSekunder(sett.seconds)}`;
    }
  }
}
