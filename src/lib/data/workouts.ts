import type { QueryData } from "@supabase/supabase-js";
import type { WeeklyVolume, Workout } from "@/lib/types";
import { iDagOslo, mandagFor, skiftDager } from "@/lib/dato";
import {
  erMaaletype,
  erUtstyr,
  oktVarighetMin,
  ukevolum,
} from "@/lib/trening";
import { opprettServerKlient } from "@/lib/supabase/server";

type ServerKlient = Awaited<ReturnType<typeof opprettServerKlient>>;

// RLS begrenser alle treningstabellene til innlogget bruker, så
// spørringene trenger aldri filtrere på user_id selv. PostgREST kapper
// svar stille ved «Max rows» (1000) – eksplisitt limit gjør taket synlig.
const MAKS_RADER = 1000;

// Volumgrafen viser de siste åtte kalenderukene (inkludert denne).
const VOLUM_UKER = 8;

// NB: må være ÉN bokstavelig streng – supabase-js parser select-strengen
// på typenivå (se mat.ts).
const OKT_KOLONNER =
  "id, performed_on, started_at, ended_at, title, notes, program_day_id, workout_exercises(id, position, note, exercises(id, name, measure, equipment, increment_kg, bar_kg), workout_sets(id, position, weight_kg, reps, seconds, distance_m))";

// Felles grunnspørring så radtypen (og dermed mappingen) har én kilde.
// Bare avsluttede økter – den pågående hører til øktsiden.
function avsluttedeOkter(supabase: ServerKlient) {
  return supabase
    .from("workouts")
    .select(OKT_KOLONNER)
    .not("ended_at", "is", null);
}

type OktRad = QueryData<ReturnType<typeof avsluttedeOkter>>[number];

function tilOkt(rad: OktRad): Workout {
  return {
    id: rad.id,
    performedOn: rad.performed_on,
    startedAt: rad.started_at,
    endedAt: rad.ended_at,
    durationMin: oktVarighetMin(rad.started_at, rad.ended_at),
    title: rad.title,
    notes: rad.notes,
    programDayId: rad.program_day_id,
    exercises: rad.workout_exercises
      .map((ovelse) => ({
        id: ovelse.id,
        position: ovelse.position,
        note: ovelse.note,
        exercise: {
          id: ovelse.exercises.id,
          name: ovelse.exercises.name,
          // DB-checkene håndhever settene; tolerant mapping som i mat.ts.
          measure: erMaaletype(ovelse.exercises.measure)
            ? ovelse.exercises.measure
            : "vekt_reps",
          equipment: erUtstyr(ovelse.exercises.equipment)
            ? ovelse.exercises.equipment
            : "annet",
          incrementKg: ovelse.exercises.increment_kg,
          barKg: ovelse.exercises.bar_kg,
        },
        sets: ovelse.workout_sets
          .map((sett) => ({
            id: sett.id,
            position: sett.position,
            weightKg: sett.weight_kg,
            reps: sett.reps,
            seconds: sett.seconds,
            distanceM: sett.distance_m,
          }))
          .sort((a, b) => a.position - b.position),
      }))
      .sort((a, b) => a.position - b.position),
  };
}

// Siste avsluttede økt. null før noe er logget eller importert.
export async function getSisteOkt(): Promise<Workout | null> {
  const supabase = await opprettServerKlient();
  const { data, error } = await avsluttedeOkter(supabase)
    .order("performed_on", { ascending: false })
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Kunne ikke hente siste økt: ${error.message}`);
  }

  return data === null ? null : tilOkt(data);
}

// Volum per uke for de siste VOLUM_UKER kalenderukene (avledet i
// trening.ts – views som weekly_volume er oppgraderingsveien).
export async function getVolumtrend(): Promise<WeeklyVolume[]> {
  const iDag = iDagOslo();
  const fra = skiftDager(mandagFor(iDag), -7 * (VOLUM_UKER - 1));

  const supabase = await opprettServerKlient();
  const { data, error } = await avsluttedeOkter(supabase)
    .gte("performed_on", fra)
    .lte("performed_on", iDag)
    .limit(MAKS_RADER);

  if (error) {
    throw new Error(`Kunne ikke hente treningsvolum: ${error.message}`);
  }

  return ukevolum((data ?? []).map(tilOkt), iDag, VOLUM_UKER);
}
