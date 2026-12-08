// Domenetypene er UI-ets kontrakt: komponentene kjenner kun disse.
// Datalaget i src/lib/data/ mapper fra DB-rader (eller mock) til disse typene,
// så komponentene aldri berøres når en datakilde byttes.

import type { Enhet } from "./enheter";
import type { Vanskelighet } from "./matlaging";
import type { Maaletype, Utstyr } from "./trening";

// Én øvelse i brukerens katalog (speiler exercises). incrementKg er
// øvelsens egen verdi – standarden per utstyr avledes i trening.ts.
export type Exercise = {
  id: string;
  name: string;
  measure: Maaletype;
  equipment: Utstyr;
  incrementKg: number | null;
  barKg: number | null;
};

// Ett GJENNOMFØRT sett (speiler workout_sets – rad = gjort). Hvilke felt
// som er satt avhenger av øvelsens measure.
export type WorkoutSet = {
  id: string;
  position: number;
  weightKg: number | null;
  reps: number | null;
  seconds: number | null;
  distanceM: number | null;
};

// Øvelsen slik den ble gjort i én økt (speiler workout_exercises).
export type WorkoutExercise = {
  id: string;
  position: number;
  exercise: Exercise;
  note: string | null;
  sets: WorkoutSet[];
};

// Én økt (speiler workouts). durationMin er AVLEDET av start/slutt og er
// null for pågående økter og importerte økter uten kjent varighet.
export type Workout = {
  id: string;
  performedOn: string; // ISO 8601-dato, norsk tid
  startedAt: string; // ISO 8601-tidspunkt
  endedAt: string | null; // null = pågår
  durationMin: number | null;
  title: string | null;
  notes: string | null;
  programDayId: string | null;
  exercises: WorkoutExercise[];
};

// Ukevolum (AVLEDET i trening.ts – lagres aldri).
export type WeeklyVolume = {
  week: string; // "Uke 24"
  volumeKg: number; // sum av vekt × reps for vekt_reps-sett i uken
};

export type Account = {
  id: string;
  name: string;
  valueNok: number;
};

export type PortfolioPoint = {
  date: string; // ISO 8601
  valueNok: number;
};

export type Metric = {
  date: string; // ISO 8601
  weightKg: number;
};

// Én datert refleksjon (speiler journal_entries-tabellen; maks én per dag).
// `rating` er dagsvurderingen (1–5) fra metrics-nøkkelen 'day_rating',
// flettet inn av datalaget – ikke en kolonne på journal_entries.
export type JournalEntry = {
  id: string;
  date: string; // ISO 8601
  title: string;
  body: string;
  rating?: number; // 1–5
};

export const REISE_KATEGORIER = [
  "ferie",
  "helgetur",
  "jobb",
  "familiebesøk",
  "annet",
] as const;

export type ReiseKategori = (typeof REISE_KATEGORIER)[number];

// Én reise (speiler trips-tabellen). Landet er ISO 3166-1 alfa-2 i små
// bokstaver (matcher verdenskart-SVG-ens id-er); landnavn og antall netter
// er avledet (formatNavn/landNavn hhv. datoene) og lagres aldri.
export type Trip = {
  id: string;
  title: string;
  countryCode: string;
  city: string | null;
  startedOn: string; // ISO 8601
  endedOn: string; // ISO 8601
  costNok: number | null;
  rating: number | null; // 1–5
  companions: string | null;
  category: ReiseKategori | null;
  notes: string | null;
};

export const MAAL_TYPER = ["misogi", "maal"] as const;

export type MaalType = (typeof MAAL_TYPER)[number];

export const MAAL_RETNINGER = ["opp", "ned"] as const;

export type MaalRetning = (typeof MAAL_RETNINGER)[number];

export const MISOGI_UTFALL = ["planlagt", "forsøkt", "fullført"] as const;

export type MisogiUtfall = (typeof MISOGI_UTFALL)[number];

export const MAAL_KILDER = ["journal", "reiser", "land"] as const;

export type MaalKilde = (typeof MAAL_KILDER)[number];

// Ett mål (speiler goals-tabellen). Misogi (ett årsdefinerende mål per år)
// har utfall i stedet for tallfremdrift. progressValue/baselineValue er
// AVLEDET og flettes inn av datalaget (journal-rating-mønsteret):
//   metricKey satt   → siste/utgangs-måling fra metric_entries
//   countSource satt → telling i journal_entries/trips
//   ellers           → sum av goal_entries (manuell logg)
// unit for automatiske mål avledes også av datalaget (metric_types/kilden).
export type Goal = {
  id: string;
  kind: MaalType;
  title: string;
  motivation: string | null;
  misogiYear: number | null;
  outcome: MisogiUtfall | null;
  reflection: string | null;
  startsOn: string | null; // ISO 8601
  dueOn: string | null; // ISO 8601; misogi: planlagt dato
  targetValue: number | null;
  unit: string | null;
  metricKey: string | null;
  direction: MaalRetning | null;
  countSource: MaalKilde | null;
  progressValue: number | null; // avledet
  baselineValue: number | null; // avledet (kun metrikk-lenkede)
};

// Ett manuelt fremdriftsinnslag (speiler goal_entries-tabellen).
export type GoalEntry = {
  id: string;
  goalId: string;
  loggedOn: string; // ISO 8601
  value: number;
  note: string | null;
};

export type MaalData = {
  maal: Goal[];
  logg: GoalEntry[];
};

// Én rad i metrikk-katalogen (speiler metric_types-tabellen).
export type MetrikkType = {
  key: string;
  label: string;
  unit: string;
};

// Én porsjonsvekt fra Matvaretabellen («stk» = 155 g) til gram-omregning.
export type FoodPortion = {
  name: string;
  grams: number;
};

// Én matvare (speiler food_items-tabellen – DELT referansedata synket fra
// Matvaretabellen, samme rader for alle brukere). Verdiene er per 100 g.
export type FoodItem = {
  id: string;
  name: string;
  kcalPer100g: number;
  proteinPer100g: number | null;
  fatPer100g: number | null;
  carbsPer100g: number | null;
  fiberPer100g: number | null;
  portions: FoodPortion[];
};

// Én Oda-vare (speiler oda_products – DELT referansedata speilet nattlig
// fra Odas åpne API av scripts/synk-oda.mjs). `id` er Odas produkt-id
// (source_id) – samme verdi som dinner_ingredients.oda_product_id.
// Prisene er tidsstemplet cache til visning/grovsortering, aldri sannhet.
export type OdaProduct = {
  id: string;
  name: string;
  brand: string | null;
  nameExtra: string | null; // pakkebeskrivelse («2 stk, 375 g»)
  grossPrice: number | null;
  grossUnitPrice: number | null;
  unitPriceUnit: string | null; // «kg», «l», «stk»
};

// Én ingrediensrad (speiler dinner_ingredients). `foodItem` flettes inn av
// datalaget; raden teller i næringsberegningen kun når både foodItem er
// satt og mengden kan regnes om til gram via enheter.ts («salt og pepper»
// står med bare label).
export type DinnerIngredient = {
  id: string;
  label: string; // navnet slik oppskriften sier det
  amount: number | null; // i `unit`; null = «etter smak»
  unit: Enhet;
  odaProductId: string | null; // kildereferanse til Oda-produktet (aldri pris)
  position: number;
  foodItem: FoodItem | null;
};

// Én middag i katalogen (speiler dinners-tabellen + ingrediensradene og
// stegene). Næring per porsjon er AVLEDET (src/lib/ernaering.ts) og lagres
// aldri. Kokeboken og /mat deler denne typen – samme data, to visninger.
export type Dinner = {
  id: string;
  title: string;
  servings: number;
  cookMinutes: number | null; // Odas oppgitte tid (eller egen), i minutter
  difficulty: Vanskelighet | null;
  notes: string | null;
  odaRecipeId: string | null;
  sourceUrl: string | null;
  ingredients: DinnerIngredient[];
  steps: DinnerStep[]; // fremgangsmåten, sortert på position
};

// Én planlagt middag (speiler dinner_plans; maks én per dag – ny lagring
// samme dag overskriver via upsert-nøkkelen (user_id, planned_on)).
export type DinnerPlan = {
  id: string;
  plannedOn: string; // ISO 8601
  dinnerId: string;
};

// Ett steg i fremgangsmåten (speiler dinner_steps; sortert på position).
export type DinnerStep = {
  id: string;
  position: number;
  body: string;
};

// Én matlagingsøkt (speiler cooking_sessions). Varighet og «sist laget»
// avledes i src/lib/matlaging.ts – lagres aldri.
export type CookingSession = {
  id: string;
  dinnerId: string;
  startedAt: string; // ISO 8601-tidspunkt
  endedAt: string | null; // null = pågår
  pausedAt: string | null; // satt mens en pause pågår
  pausedSeconds: number; // sum av avsluttede pauser – trekkes fra varigheten
};

// Alt matlagingsvisningen trenger for én middag. Heter ikke «Matlaging» –
// det navnet har klientkomponenten, og begge importeres i samme side.
export type MatlagingsData = {
  aktivOkt: CookingSession | null;
  gjorteStegIder: string[]; // avhukede steg i den aktive økten
  historikk: CookingSession[]; // avsluttede, nyest først, maks 10
  antallOkter: number; // ALLE avsluttede økter (eksakt telling)
};

export type Habit = {
  id: string;
  name: string;
};

// Én rad = vanen ble gjennomført den dagen (speiler habit_entries-tabellen).
export type HabitEntry = {
  habitId: string;
  date: string; // ISO 8601
};

export type VaneData = {
  vaner: Habit[];
  oppforinger: HabitEntry[];
  periode: { fra: string; til: string };
};

export type DashboardData = {
  sisteOkt: Workout | null; // null før første økt er logget/importert
  volumtrend: WeeklyVolume[];
  kontoer: Account[];
  portefolje: PortfolioPoint[];
  vekt: Metric[];
  journal: JournalEntry[];
  maal: Goal[];
  vaner: Habit[];
  vaneOppforinger: HabitEntry[];
  vanePeriode: { fra: string; til: string };
};
