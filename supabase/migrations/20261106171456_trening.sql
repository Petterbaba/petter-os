-- trening: fase 3 – styrketrening med program, logg og Gravitus-import.
-- Design og beslutninger: docs/trening.md. Tre lag:
--   katalog  – exercises (per bruker, arkiveres – slettes aldri),
--              exercise_aliases (kildenavn → øvelse; importen slår opp
--              her, og flere Gravitus-navn kan peke på samme øvelse),
--              exercise_muscles (for «harde sett per muskelgruppe»).
--   program  – training_programs (oppstartssvarene lagres per program),
--              program_days, program_exercises. ends_on null = utkast
--              («venter på program» – fylles i en Claude-økt).
--   logg     – workouts → workout_exercises → workout_sets. Rad i
--              workout_sets = GJENNOMFØRT sett (kokebok-mønsteret):
--              planlagte sett med foreslått vekt lever i klienten til de
--              hukes av.
-- Avledet og aldri lagret (src/lib/trening.ts): e1RM, dobbel progresjon,
-- uke i syklusen/deload, rekorder, volum og oppmøte. Presis validering
-- (hvilke felt et sett krever ut fra øvelsens measure) bor i actionen;
-- databasen håndhever det generiske.
--
-- RLS-malen overalt. Barnetabellene har exists-sjekk mot forelderen i
-- både insert OG update (dinner_steps-begrunnelsen: FK-sjekker omgår RLS,
-- så uten den kunne en rad festes til en annen brukers gjettede uuid).
-- Update trenger den her fordi øvelser kan byttes ut (sammenslåing av
-- aliaser, bytte øvelse i program/økt) – til forskjell fra cooking_sessions.
--
-- Grants: Supabase slutter å gi nye tabeller automatiske rettigheter
-- (eksisterende prosjekter fra 30. okt 2026). Per 6. nov 2026 gir
-- prosjektets default privileges fortsatt alt til anon og authenticated,
-- men migrasjonen gjør tilgangen eksplisitt så den ikke avhenger av når
-- endringen slår inn: authenticated får CRUD, anon ingenting (appen
-- leser aldri som anon – proxy.ts sender uinnloggede til /logg-inn).

-- --- exercises --------------------------------------------------------------

create table public.exercises (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid(),  -- ingen FK mot auth.users
  name         text not null check (btrim(name) <> ''),
  -- Måletypen avgjør hvilke settfelt actionen krever:
  --   vekt_reps – kg × reps · reps – kroppsvekt · assistert – hjelpevekt
  --   (mer kg = lettere) · tid – sekunder · distanse_tid – meter + sekunder
  measure      text not null
    check (measure in ('vekt_reps', 'reps', 'assistert', 'tid', 'distanse_tid')),
  equipment    text not null
    check (equipment in ('stang', 'manualer', 'kabel', 'maskin', 'kroppsvekt', 'annet')),
  -- Økningssteg ved dobbel progresjon; standard per utstyr settes av
  -- appen (stang 2,5 · manualer 2 · kabel 2,5 · maskin 5).
  increment_kg numeric check (increment_kg > 0),
  bar_kg       numeric check (bar_kg >= 0),  -- skivekalkulatoren
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.exercises enable row level security;

create policy "exercises_select" on public.exercises
  for select to authenticated using (user_id = (select auth.uid()));
create policy "exercises_insert" on public.exercises
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "exercises_update" on public.exercises
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "exercises_delete" on public.exercises
  for delete to authenticated using (user_id = (select auth.uid()));

-- Navnet er unikt per bruker blant ikke-arkiverte øvelser, uavhengig av
-- store/små bokstaver («Dips» og «dips» er samme øvelse).
create unique index exercises_name_idx
  on public.exercises (user_id, lower(name)) where archived_at is null;

create trigger exercises_updated_at
  before update on public.exercises
  for each row execute function public.set_updated_at();

-- --- exercise_aliases -------------------------------------------------------

create table public.exercise_aliases (
  id          uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  user_id     uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  -- Enumerert som trips.category: ny importkilde = ny migrasjon.
  source      text not null check (source in ('gravitus')),
  name        text not null check (btrim(name) <> ''),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.exercise_aliases enable row level security;

create policy "exercise_aliases_select" on public.exercise_aliases
  for select to authenticated using (user_id = (select auth.uid()));
create policy "exercise_aliases_insert" on public.exercise_aliases
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.exercises e where e.id = exercise_id));
-- Sammenslåing = aliaset flyttes til en annen øvelse.
create policy "exercise_aliases_update" on public.exercise_aliases
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.exercises e where e.id = exercise_id));
create policy "exercise_aliases_delete" on public.exercise_aliases
  for delete to authenticated using (user_id = (select auth.uid()));

-- Importens oppslag: ett kildenavn peker på nøyaktig én øvelse.
create unique index exercise_aliases_source_name_idx
  on public.exercise_aliases (user_id, source, name);
create index exercise_aliases_exercise_idx
  on public.exercise_aliases (exercise_id);

create trigger exercise_aliases_updated_at
  before update on public.exercise_aliases
  for each row execute function public.set_updated_at();

-- --- exercise_muscles -------------------------------------------------------
-- Rad = øvelsen trener muskelgruppen (habit_entries-prinsippet). Settet er
-- enumerert: «harde sett per muskelgruppe» krever faste nøkler.

create table public.exercise_muscles (
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  muscle      text not null check (muscle in (
    'bryst', 'lats', 'ovre_rygg', 'fremre_skulder', 'side_skulder',
    'bakre_skulder', 'biceps', 'triceps', 'quadriceps', 'hamstrings',
    'sete', 'legger', 'mage')),
  user_id     uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  role        text not null default 'primaer'
    check (role in ('primaer', 'sekundaer')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (exercise_id, muscle)
);

alter table public.exercise_muscles enable row level security;

create policy "exercise_muscles_select" on public.exercise_muscles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "exercise_muscles_insert" on public.exercise_muscles
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.exercises e where e.id = exercise_id));
create policy "exercise_muscles_update" on public.exercise_muscles
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.exercises e where e.id = exercise_id));
create policy "exercise_muscles_delete" on public.exercise_muscles
  for delete to authenticated using (user_id = (select auth.uid()));

-- PK-en dekker (exercise_id).
create index exercise_muscles_user_idx
  on public.exercise_muscles (user_id);

create trigger exercise_muscles_updated_at
  before update on public.exercise_muscles
  for each row execute function public.set_updated_at();

-- --- training_programs ------------------------------------------------------

create table public.training_programs (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid(),
  name            text not null check (btrim(name) <> ''),
  starts_on       date not null,
  -- Planlagt slutt (kan dekke flere sykluser). null = utkast som venter
  -- på innhold fra Claude-økta (alternativ A i docs/trening.md).
  ends_on         date,
  cycle_weeks     smallint not null default 6 check (cycle_weeks > 0),
  -- null = ingen deload. Deload-regelen (halve sett, RPE 6–7) er ren
  -- logikk i src/lib/trening.ts, ikke lagret per uke.
  deload_week     smallint,
  -- Svarene på oppstartsspørsmålene, lagret per program så det synes hva
  -- hvert program bygde på. Fritekst til spørreskjemaet er designet (PR 5).
  goal            text,
  experience      text,
  days_per_week   smallint check (days_per_week between 1 and 7),
  session_minutes smallint check (session_minutes > 0),
  equipment       text,
  limitations     text,
  wishes          text,
  principles      text,  -- RPE-skala, oppvarming, pauser – vises på programsiden
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  check (deload_week is null or deload_week between 1 and cycle_weeks)
);

alter table public.training_programs enable row level security;

create policy "training_programs_select" on public.training_programs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "training_programs_insert" on public.training_programs
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "training_programs_update" on public.training_programs
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "training_programs_delete" on public.training_programs
  for delete to authenticated using (user_id = (select auth.uid()));

-- Aktivt program = det som dekker dagens dato. Overlapp avvises i
-- action/Claude-økta; en eksklusjonsbegrensning (btree_gist) er
-- oppgraderingsveien.
create index training_programs_user_idx
  on public.training_programs (user_id, starts_on desc);

create trigger training_programs_updated_at
  before update on public.training_programs
  for each row execute function public.set_updated_at();

-- --- program_days -----------------------------------------------------------

create table public.program_days (
  id              uuid primary key default gen_random_uuid(),
  program_id      uuid not null references public.training_programs (id) on delete cascade,
  user_id         uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  position        smallint not null default 0,
  name            text not null check (btrim(name) <> ''),  -- «Bein»
  planned_weekday smallint check (planned_weekday between 1 and 7),  -- 1 = mandag; null = fleksibel
  kind            text not null default 'styrke' check (kind in ('styrke', 'lop')),
  description     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.program_days enable row level security;

create policy "program_days_select" on public.program_days
  for select to authenticated using (user_id = (select auth.uid()));
create policy "program_days_insert" on public.program_days
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.training_programs p where p.id = program_id));
create policy "program_days_update" on public.program_days
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.training_programs p where p.id = program_id));
create policy "program_days_delete" on public.program_days
  for delete to authenticated using (user_id = (select auth.uid()));

-- Dagene hentes per program i rekkefølge; dekker også FK-en.
create index program_days_program_idx
  on public.program_days (program_id, position);
create index program_days_user_idx
  on public.program_days (user_id);

create trigger program_days_updated_at
  before update on public.program_days
  for each row execute function public.set_updated_at();

-- --- program_exercises ------------------------------------------------------

create table public.program_exercises (
  id                      uuid primary key default gen_random_uuid(),
  program_day_id          uuid not null references public.program_days (id) on delete cascade,
  exercise_id             uuid not null references public.exercises (id),
  user_id                 uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  position                smallint not null default 0,
  sets                    smallint not null check (sets > 0),
  -- Reps er null for tidsøvelser. Like verdier = ett tall («8»).
  rep_min                 smallint check (rep_min > 0),
  rep_max                 smallint check (rep_max > 0),
  -- Mål-RPE for siste sett (logges ikke per sett – brukerens valg).
  rpe_min                 numeric(3,1) check (rpe_min between 1 and 10),
  rpe_max                 numeric(3,1) check (rpe_max between 1 and 10),
  rest_min_s              smallint check (rest_min_s >= 0),
  rest_max_s              smallint check (rest_max_s >= 0),
  -- «Pull-ups eller nedtrekk».
  alternative_exercise_id uuid references public.exercises (id),
  notes                   text,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  check (rep_min is null or rep_max is null or rep_min <= rep_max),
  check (rpe_min is null or rpe_max is null or rpe_min <= rpe_max),
  check (rest_min_s is null or rest_max_s is null or rest_min_s <= rest_max_s)
);

alter table public.program_exercises enable row level security;

create policy "program_exercises_select" on public.program_exercises
  for select to authenticated using (user_id = (select auth.uid()));
-- Dagen, øvelsen og ev. alternativet må alle være brukerens egne.
create policy "program_exercises_insert" on public.program_exercises
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.program_days d where d.id = program_day_id)
    and exists (select 1 from public.exercises e where e.id = exercise_id)
    and (alternative_exercise_id is null
      or exists (select 1 from public.exercises e where e.id = alternative_exercise_id)));
create policy "program_exercises_update" on public.program_exercises
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.program_days d where d.id = program_day_id)
    and exists (select 1 from public.exercises e where e.id = exercise_id)
    and (alternative_exercise_id is null
      or exists (select 1 from public.exercises e where e.id = alternative_exercise_id)));
create policy "program_exercises_delete" on public.program_exercises
  for delete to authenticated using (user_id = (select auth.uid()));

create index program_exercises_day_idx
  on public.program_exercises (program_day_id, position);
-- FK-indekser (performance-advisor: unindexed_foreign_keys).
create index program_exercises_exercise_idx
  on public.program_exercises (exercise_id);
create index program_exercises_alternative_idx
  on public.program_exercises (alternative_exercise_id);
create index program_exercises_user_idx
  on public.program_exercises (user_id);

create trigger program_exercises_updated_at
  before update on public.program_exercises
  for each row execute function public.set_updated_at();

-- --- workouts ---------------------------------------------------------------

create table public.workouts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid(),
  performed_on   date not null,  -- norsk dato (iDagOslo() / UTC→Oslo ved import)
  started_at     timestamptz not null default now(),
  ended_at       timestamptz,  -- null = pågår
  -- Historikken skal overleve at et program slettes: koblingen nulles.
  program_day_id uuid references public.program_days (id) on delete set null,
  title          text,  -- Gravitus-tittel eller programdagens navn
  notes          text,
  source         text not null default 'app' check (source in ('app', 'gravitus')),
  source_ref     text,  -- Gravitus: started_at slik den står i eksporten
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (ended_at is null or ended_at >= started_at)
);

alter table public.workouts enable row level security;

create policy "workouts_select" on public.workouts
  for select to authenticated using (user_id = (select auth.uid()));
create policy "workouts_insert" on public.workouts
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and (program_day_id is null
      or exists (select 1 from public.program_days d where d.id = program_day_id)));
create policy "workouts_update" on public.workouts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and (program_day_id is null
      or exists (select 1 from public.program_days d where d.id = program_day_id)));
create policy "workouts_delete" on public.workouts
  for delete to authenticated using (user_id = (select auth.uid()));

-- Maks én pågående økt per bruker (23505 → gjenoppta, kokebok-mønsteret).
create unique index workouts_active_idx
  on public.workouts (user_id) where ended_at is null;
-- Importen er idempotent: samme Gravitus-økt kan ikke legges inn to ganger.
create unique index workouts_source_ref_idx
  on public.workouts (user_id, source, source_ref) where source_ref is not null;
-- Historikk og ukestripe: brukerens økter nyest først.
create index workouts_user_performed_idx
  on public.workouts (user_id, performed_on desc);
create index workouts_program_day_idx
  on public.workouts (program_day_id);

create trigger workouts_updated_at
  before update on public.workouts
  for each row execute function public.set_updated_at();

-- --- workout_exercises ------------------------------------------------------
-- Nivået mellom økt og sett (Gravitus' group_number): øvelsens plass i
-- økta og øvelsesnotatet («notat til neste gang»).

create table public.workout_exercises (
  id          uuid primary key default gen_random_uuid(),
  workout_id  uuid not null references public.workouts (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id),
  user_id     uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  position    smallint not null default 0,
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.workout_exercises enable row level security;

create policy "workout_exercises_select" on public.workout_exercises
  for select to authenticated using (user_id = (select auth.uid()));
create policy "workout_exercises_insert" on public.workout_exercises
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.workouts w where w.id = workout_id)
    and exists (select 1 from public.exercises e where e.id = exercise_id));
create policy "workout_exercises_update" on public.workout_exercises
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.workouts w where w.id = workout_id)
    and exists (select 1 from public.exercises e where e.id = exercise_id));
create policy "workout_exercises_delete" on public.workout_exercises
  for delete to authenticated using (user_id = (select auth.uid()));

create index workout_exercises_workout_idx
  on public.workout_exercises (workout_id, position);
-- «Forrige» og fremgang per øvelse; dekker også FK-en.
create index workout_exercises_exercise_idx
  on public.workout_exercises (exercise_id);
create index workout_exercises_user_idx
  on public.workout_exercises (user_id);

create trigger workout_exercises_updated_at
  before update on public.workout_exercises
  for each row execute function public.set_updated_at();

-- --- workout_sets -----------------------------------------------------------
-- Rad = gjennomført sett. Oppvarmingssett er vanlige sett (brukerens
-- valg); RPE logges ikke. Hvilke felt som er påkrevd avgjøres av
-- øvelsens measure i actionen – databasen krever bare at settet måler
-- noe, og at alt er ikke-negativt.

create table public.workout_sets (
  id                  uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises (id) on delete cascade,
  user_id             uuid not null default auth.uid(),  -- denormalisert (RLS uten join)
  position            smallint not null default 0,
  weight_kg           numeric check (weight_kg >= 0),  -- null for kroppsvekt
  reps                smallint check (reps >= 0),
  seconds             integer check (seconds >= 0),
  distance_m          numeric check (distance_m >= 0),
  created_at          timestamptz not null default now(),  -- = tidspunktet settet ble huket av
  updated_at          timestamptz not null default now(),
  check (num_nonnulls(reps, seconds, distance_m) > 0)
);

alter table public.workout_sets enable row level security;

create policy "workout_sets_select" on public.workout_sets
  for select to authenticated using (user_id = (select auth.uid()));
-- Ingen krav om pågående økt (til forskjell fra cooking_session_steps):
-- importen skriver sett i avsluttede økter, og historikken skal kunne
-- rettes i etterkant.
create policy "workout_sets_insert" on public.workout_sets
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.workout_exercises we where we.id = workout_exercise_id));
create policy "workout_sets_update" on public.workout_sets
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.workout_exercises we where we.id = workout_exercise_id));
create policy "workout_sets_delete" on public.workout_sets
  for delete to authenticated using (user_id = (select auth.uid()));

create index workout_sets_exercise_idx
  on public.workout_sets (workout_exercise_id, position);
create index workout_sets_user_idx
  on public.workout_sets (user_id);

create trigger workout_sets_updated_at
  before update on public.workout_sets
  for each row execute function public.set_updated_at();

-- --- grants -----------------------------------------------------------------
-- Revoke først, så resultatet er det samme med gamle og nye defaults
-- (de gamle ga også truncate/references/trigger).

revoke all on table
  public.exercises, public.exercise_aliases, public.exercise_muscles,
  public.training_programs, public.program_days, public.program_exercises,
  public.workouts, public.workout_exercises, public.workout_sets
  from anon, authenticated;

grant select, insert, update, delete on table
  public.exercises, public.exercise_aliases, public.exercise_muscles,
  public.training_programs, public.program_days, public.program_exercises,
  public.workouts, public.workout_exercises, public.workout_sets
  to authenticated;
