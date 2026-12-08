# Trening (fase 3) – designdokument

Status: **under bygging**. PR 0 (Vercel-region) og PR 1 (migrasjon
`20261106171456_trening`, domenetyper, datalag, ren logikk i
`src/lib/trening.ts`) er gjort 6. nov 2026 – se Rekkefølge. **8. des
2026: retningen er endret til kun logging først** (se Retningsendring);
program-delene under står som referanse for når programmet kommer.

Bakgrunn: [treningsapp-og-apple-health.md](treningsapp-og-apple-health.md)
(PWA først, egen app senere ved behov).

## Retningsendring (brukerens, 8. des 2026): kun logging først

- **Program er parkert.** `/trening` bygges som ren treningslogg som
  erstatter Gravitus: logge raskt, se «Forrige», historikk og fremgang.
  Program (syklus, deload, «øk vekten»-pil, spørreskjema, Claude-
  generering) kommer senere oppå loggen – når egne logger viser hva som
  trengs. Begrunnelse: loggingen er verdien i hverdagen, og program-
  modellen var ikke moden (se under).
- **Når programmet kommer: bibliotek, ikke én kjøring.** Brukeren vil ha
  flere programmer å velge mellom, og appen spør om startdato når et
  program velges. Modellen blir mal + kjøring: `training_programs` = mal
  (uten datoer), ny `program_runs(program_id, starts_on, ends_on)` =
  kjøring; «uke X av N» regnes fra kjøringen. Egen migrasjon den gang.
  Programtabellene fra PR 1 står tomme og ubrukt til da (droppes ikke –
  de omformes uansett).
- **«Gjenta økt» erstatter programmet i hverdagen:** start fra en
  tidligere økt (f.eks. siste «Push») med samme øvelser, forhåndsutfylt
  med forrige vekter og mål-RPE.
- **To RPE-tall** (brukerens, 8. des 2026):
  - **Mål-RPE per øvelse** settes når økta planlegges (1–10, halve steg
    tillatt) og vises på øvelseskortet; gjelder siste sett. Logges IKKE
    per sett. Lagres som `workout_exercises.target_rpe`.
  - **Anstrengelse for hele økta** (1–10, hele tall, valgfri) settes i
    sammendraget ved avslutning: `workouts.effort`. Samme skala og nivå
    som Apple Healths Workout Effort (iOS 18; 1–3 lett, 4–6 moderat, 7–8
    hard, 9–10 alt du har) – det er DETTE tallet som sendes til Apple
    senere. Importerte Gravitus-økter har ingen verdi.
  - Begge kolonnene legges til i én migrasjon i PR 3.
- **Rute: `/trening`**, `/styrke` videresendes (redirect i `next.config`).
- **Hengende kneløft = hengende beinhev** (samme øvelse).

## Beslutninger (brukerens, okt. 2026)

- **Styrke først, løping i baksetet.** Kondisjon hører til samme domene
  og datamodell, men løpemodulens UI kommer etter styrke.
- ~~RPE står i programmet, logges ikke per sett.~~ Erstattet av «To
  RPE-tall» over (8. des 2026).
- **Oppvarmingssett er vanlige sett** med lettere vekt – ingen egen
  markering.
- **(Parkert 8. des) Programgenerering: alternativ A til å begynne med.** Appen samler
  svarene på oppstartsspørsmålene; Claude lager programmet i en Claude
  Code-økt (Supabase MCP), samme mønster som oppskriftsimporten fra Oda.
  Alternativ B (appen kaller Claude API selv) kan komme senere uten
  tabellendringer.
- **Spørsmålene stilles av appen** ved nytt program og når et program
  utløper, forhåndsutfylt med forrige svar.
- **Utseende skreddersys til petter-os:** layout og interaksjoner fra
  mockupen «Treningslogg» (claude.ai-artifact), men med petter-os sine
  tokens og begge temaer. Mockupens grønne «øk vekten»-pil får
  aksentfargen (én aksent per tema).
- **Navigasjon: undersider, ingen bunnmeny** (anbefalt, se Ruter).
- **Historikken fra Gravitus importeres** – ca. tre års logg, se Import.

## Brukerflyt

**Hver økt (kun logging – gjeldende plan fra 8. des 2026):**

1. `/trening` viser ukestripen (dager trent denne uka), siste økt og
   knapper/lenker til «Start økt», Historikk og Fremgang.
2. «Start økt»: **Gjenta økt** (velg en tidligere økt – øvelser, vekter
   og mål-RPE fra sist) eller **tom økt** (legg til øvelser fra
   katalogen). Mål-RPE per øvelse kan settes/endres. Økta opprettes som
   pågående (overlever reload, følger mellom enheter – kokebok-
   mønsteret).
3. Øktsiden: ett kort per øvelse (med mål-RPE) og kolonnene *Sett |
   Forrige | Kg | Reps | ✓*, forhåndsutfylt med forrige vekt. Trykk på kg/reps for å
   endre (lokalt til settet hukes av). Avhuking lagrer settet og starter
   hviletimeren (ring, −15 s / +15 s, «Hopp over»). «Legg til sett»,
   «Fjern sett» (sveip eller knapp, med «Angre»), «Legg til øvelse».
   Skivekalkulator for stangøvelser. Skjermbryter (Wake Lock) som i
   kokeboken.
4. «Avslutt» → sammendrag: tid, sett, nye rekorder, endring per øvelse
   mot forrige gang, **anstrengelse 1–10** (valgfri – går til Apple
   senere), «notat til neste gang» → «Lagre økt».

**Nytt program (alternativ A – PARKERT 8. des 2026, se Retningsendring):**

1. Programmet utløper (eller «Nytt program»): appen viser spørreskjemaet
   ferdig utfylt med forrige svar – mål, erfaring, dager per uke, tid per
   økt, utstyr, skader/begrensninger, ønsker.
2. Svarene lagres som et program-utkast («venter på program»).
3. I en Claude Code-økt: Claude leser utkastet og historikken (arbeids-
   vekter, e1RM-trend, oppmøte), diskuterer, og skriver programdagene og
   øvelsene inn i utkastet.
4. Utkastet blir aktivt fra startdatoen.

## Datamodell

Alle tabeller følger RLS-malen (`user_id uuid not null default
auth.uid()` + fire policyer, barnetabeller denormaliserer `user_id`, ingen
FK mot `auth.users`). **Nye tabeller etter 30. okt 2026 trenger eksplisitt
`grant select, insert, update, delete … to authenticated`** (Supabase
endrer standard-grants – sjekk changelogen før migrasjonen).

### Katalog

**`exercises`** (per bruker, arkiveres – slettes aldri)

| Kolonne | Type | Merknad |
|---|---|---|
| `name` | text | Norsk visningsnavn, unikt per bruker blant ikke-arkiverte |
| `measure` | text check | `vekt_reps` · `reps` (kroppsvekt) · `assistert` (hjelpevekt – mer kg = lettere) · `tid` · `distanse_tid` |
| `equipment` | text check | `stang` · `manualer` · `kabel` · `maskin` · `kroppsvekt` · `annet` |
| `increment_kg` | numeric null | Økningssteg ved dobbel progresjon. Standard per utstyr: stang 2,5 · manualer 2 · kabel 2,5 · maskin 5; justerbart per øvelse |
| `bar_kg` | numeric null | Stangvekt for skivekalkulatoren (20 for olympisk stang) |
| `archived_at` | timestamptz null | Katalogregelen |

**`exercise_aliases`** – `exercise_id`, `source` (`gravitus`), `name`.
Unik `(user_id, source, name)`. Flere Gravitus-navn kan peke på samme
øvelse (sammenslåing), og importen slår opp her.

**`exercise_muscles`** – `exercise_id`, `muscle` (enumerert check:
`bryst`, `lats`, `ovre_rygg`, `fremre_skulder`, `side_skulder`,
`bakre_skulder`, `biceps`, `triceps`, `quadriceps`, `hamstrings`, `sete`,
`legger`, `mage`), `role` (`primaer`/`sekundaer`). Trengs for «harde sett
per muskelgruppe per uke».

### Program (plan)

**`training_programs`**

| Kolonne | Merknad |
|---|---|
| `name` | «Høst/vinter 2026» |
| `starts_on`, `ends_on` | `ends_on` er planlagt slutt (kan dekke flere sykluser); null = utkast uten innhold ennå |
| `cycle_weeks` | 6 |
| `deload_week` | 6 (null = ingen deload) – deload-regelen (halve sett, RPE 6–7) ligger i ren logikk, ikke per uke i DB |
| `goal`, `experience`, `days_per_week`, `session_minutes`, `equipment`, `limitations`, `wishes` | Svarene på oppstartsspørsmålene – lagres per program, så det synes hva hvert program bygde på |
| `principles` | Fritekst: RPE-skala, oppvarming, pauser – vises på programsiden |

Overlappende aktive programmer avvises i action/Claude-økta (en
eksklusjonsbegrensning med `btree_gist` er oppgraderingsveien).

**`program_days`** – `program_id`, `position`, `name` («Bein»),
`planned_weekday` (1–7, null = fleksibel), `kind` (`styrke`/`lop`),
`description` («Ukens tyngste økt …»).

**`program_exercises`** – `program_day_id`, `exercise_id`, `position`,
`sets`, `rep_min`, `rep_max`, `rpe_min`, `rpe_max` (numeric(3,1); like
verdier = én RPE), `rest_min_s`, `rest_max_s`, `alternative_exercise_id`
(null – «Pull-ups eller nedtrekk»), `notes`.

Løpedagens innhold varierer med uka (uke 1 og 4 progressiv tur, 2 og 5
4×4, 3 pyramide, 6 rolig). Det får egen tabell når løpemodulen bygges
(f.eks. `program_day_variants(program_day_id, weeks smallint[], name,
description)`) – egen migrasjon.

### Logg (det som faktisk skjedde)

**`workouts`**

| Kolonne | Merknad |
|---|---|
| `performed_on` | date, norsk dato (`iDagOslo()` / UTC→Oslo ved import) |
| `started_at`, `ended_at` | timestamptz; `ended_at` null = pågående. Delvis unik `(user_id) where ended_at is null` = maks én pågående økt |
| `program_day_id` | null for frie og importerte økter |
| `title` | Fra Gravitus («Push 4xW V1»), ellers programdagens navn |
| `notes` | Øktnotat |
| `source`, `source_ref` | `app`/`gravitus`; `source_ref` = Gravitus `started_at`. Delvis unik `(user_id, source, source_ref)` gjør importen idempotent |

**`workout_exercises`** – `workout_id`, `exercise_id`, `position`,
`note`. Nivået mellom økt og sett: tilsvarer Gravitus' `group_number`, og
er der øvelsesnotater («Dropset last», «notat til neste gang») bor.

**`workout_sets`** – `workout_exercise_id`, `position`, `weight_kg`
(numeric, null for kroppsvekt), `reps`, `seconds`, `distance_m`.
**Rad = gjennomført sett** (kokebok-mønsteret): planlagte sett med
foreslått vekt lever i klienten til de hukes av. Hvilke felt som er
påkrevd avgjøres av øvelsens `measure` – valideres i actionen; DB
håndhever kun generisk `>= 0`.

### Avledet – lagres aldri

Ren logikk i `src/lib/trening.ts` (maal.ts/ernaering.ts-presedensen):

- **e1RM (Epley):** `kg × (1 + reps/30)` – samme formel som Gravitus,
  så historiske tall stemmer.
- **Dobbel progresjon:** se forrige økt med samme øvelse. Arbeidsvekt =
  tyngste vekt; settene på arbeidsvekten. Når alle disse når `rep_max`
  → foreslå `arbeidsvekt + increment_kg`, ellers samme vekt. Regelen ser
  bare på settene med tyngste vekt, så oppvarmings- og dropsett påvirker
  den ikke. `assistert` går motsatt vei (mindre hjelpevekt). `reps`:
  ved toppen foreslås «legg på vekt» eller flere reps.
- **Uke i syklusen og deload:** fra `starts_on`; i deload-uka foreslås
  halve sett (rundet opp) og RPE 6–7.
- **Rekorder, «Forrige», harde sett per muskelgruppe per uke, oppmøte
  («4 av 5 økter»).**
- Gravitus-kolonnene `one_rep_equivalent` og `is_pr` importeres ikke.

Volum beregnes først i datalaget; et `security_invoker`-view
(`weekly_volume`) er oppgraderingsveien hvis det blir tregt.

## Ruter

| Rute | Innhold |
|---|---|
| `/trening` | Knutepunkt (mockupens Hjem): ukestripe, siste økt, «Start økt» (Gjenta / tom), kort videre til Historikk/Fremgang |
| `/trening/okt/[id]` | Pågående økt, uten navigasjon – bare «Avslutt» |
| `/trening/historikk` (+ `/[id]`) | Økter gruppert per uke, filter per økttype; detalj med alle sett og rekorder |
| `/trening/fremgang` | e1RM per øvelse (flest reps for kroppsvekt), 6 uker / 3 mnd / 6 mnd, øvelsesliste med trendgraf |
| `/trening/program` | PARKERT – programbibliotek (velg program → startdato), aktiv kjøring med uke X av N |
| `/trening/importer` | Gravitus-import (opplasting) |

Undersidene har `SideHeader` + `TilbakeLenke` til `/trening` (må være der
– en installert PWA har ingen tilbakeknapp). `/styrke` byttes ut med
`/trening` (hjemmemenyen, dashbord-modulen; redirect fra `/styrke` i
`next.config`). Gjenstår: Program-siden og spørreskjemaet er ikke med i
mockupen og må designes.

## Ytelse: optimistisk avhuking (bevisst unntak)

- **Hele appen:** Vercel-funksjonene står trolig i standardregionen
  `iad1` (Washington) mens databasen er i Stockholm – hver spørring
  krysser Atlanteren. Sjekk `x-vercel-id` på et sidekall; bytt til `arn1`
  (Stockholm) under Settings → Functions → Function Regions eller med
  `"regions": ["arn1"]` i `vercel.json`. ✓ Gjort i PR 0 (`vercel.json`).
- **Loggingen:** avhuking av sett bruker React 19 `useOptimistic` –
  haken og hviletimeren kommer umiddelbart, lagringen skjer i bakgrunnen,
  og ved feil ruller settet tilbake med melding. Endring av kg/reps er
  lokal til avhuking. Unntaket fra «ikke optimistisk UI» dokumenteres i
  CLAUDE.md og gjelder kun settlogging. Ingen offline-støtte.

## Import fra Gravitus

**Hente filen:** logg inn på gravitus.com i nettleseren →
gravitus.com/users/export/ → last ned CSV. Filen inneholder navn og
e-post i profilseksjonen og skal **aldri** i repoet (legg den i
gitignored `backups/gravitus/` om den lagres lokalt).

**Formatet** (én CSV med flere seksjoner, hver med egen overskriftsrad):

- `Profile` – ignoreres.
- `Workouts` – `started_at` (UTC), `duration_seconds`, `title` (kan være
  tom), `bodyweight` (tom).
- `Workout Sets` – `group_number` (øvelsens rekkefølge i økta),
  `set_number`, `seconds`, `distance_m`, `reps`, `weight` (**pund**),
  `rpe` (tom), `exercise` (engelsk navn), `workout` (koblingsnøkkel =
  `started_at` + mellomrom + tittel, `None` når tittelen mangler).
- `Workout Group Notes` – `group_number`, `note`, `workout`.
- Mal-, video- og tips-seksjonene er tomme.

**Regler:**

- Vekt: `lb × 0,45359237`, rundet til to desimaler (de fleste lander på
  hele eller kvarte kg; maskinstabler gir f.eks. 36,2).
- Sett med `reps = 0` hoppes over (planlagte sett som ikke ble tatt).
- Sett med `seconds` og uten reps → måletype `tid`.
- Sett uten vekt (pull-ups, dips, chins, hengende beinhev) → `reps`.
- «Assisted Pull-Up» → `assistert`.
- Gruppenotater → `workout_exercises.note`.
- `performed_on` = norsk dato for `started_at`; `ended_at` =
  `started_at + duration_seconds` (to økter fra 2023 mangler varighet).
- Øvelsesnavn slås opp i `exercise_aliases`; ukjente navn opprettes som
  ny øvelse med det engelske navnet og gjettet måletype, og kan døpes om
  eller slås sammen senere.
- Idempotent: eksisterende `(source='gravitus', source_ref=started_at)`
  hoppes over, så samme fil kan lastes opp flere ganger (Gravitus brukes
  parallelt til `/trening` er klar).

**Hvor:** opplasting på `/trening/importer` (server action leser filen i
minnet, lagrer ingenting av selve filen). RLS og `user_id`-defaulten gjør
jobben, det virker for alle brukere, og det passer kravet om å bare bruke
webappen. Filen er ca. 300 kB – under server actions' standardgrense på
1 MB. Alternativet (`npm run import:gravitus` med direkte DB-tilkobling)
ble valgt bort: det krever bruker-id som argument og terminal.

### Øvelsesmapping (forslag – godkjennes før import)

★ = finnes i det nåværende programmet. ⚠ = kandidat for sammenslåing,
avgjøres av brukeren.

| Gravitus | Norsk navn | Utstyr | Måletype |
|---|---|---|---|
| Bench Press | Benkpress (stang) ★ | stang | vekt_reps |
| Dumbelll Bench Press | Benkpress (manualer) – skrivefeil i kilden | manualer | vekt_reps |
| Incline Dumbbell Press | Skrå manualpress ★ | manualer | vekt_reps |
| Hammer Strength Incline Press | Skråpress (Hammer Strength) | maskin | vekt_reps |
| Pec Deck · Machine Fly · Butterfly | Pec deck ⚠ (trolig samme maskin) | maskin | vekt_reps |
| Incline Seated Cable Fly | Skrå kabelflyes | kabel | vekt_reps |
| Incline Dumbbell Fly | Skrå flyes (manualer) | manualer | vekt_reps |
| Dip | Dips | kroppsvekt | reps |
| Dumbbell Shoulder Press | Sittende skulderpress (manualer) ★ | manualer | vekt_reps |
| Shoulder Press Machine | Skulderpress (maskin) | maskin | vekt_reps |
| Hammer Strength Iso Lateral Shoulder Press | Skulderpress (Hammer Strength) | maskin | vekt_reps |
| Seated Military Press Smith Machine | Sittende skulderpress (smith) | maskin | vekt_reps |
| Overhead Press | Stående skulderpress (stang) | stang | vekt_reps |
| Arnold Press | Arnoldpress | manualer | vekt_reps |
| Dumbbell Lateral Raise | Sidehev med manualer ★ | manualer | vekt_reps |
| One Arm Cable Lateral Raise | Sidehev i kabel ★ | kabel | vekt_reps |
| Face Pull | Face pulls ★ | kabel | vekt_reps |
| Reverse Pec Deck | Omvendt flyes (maskin) | maskin | vekt_reps |
| Dumbbell Shrug | Skuldertrekk (manualer) | manualer | vekt_reps |
| Cable Rope Triceps Extensions | Triceps pushdown (tau) ★ | kabel | vekt_reps |
| Pushdown | Triceps pushdown ⚠ (stang/tau?) | kabel | vekt_reps |
| Seated Overhead Cable Tricep Rope Extension | Triceps overhead (kabel, tau) | kabel | vekt_reps |
| Dumbbell Skull Crusher | Skullcrushers (manualer) ★ | manualer | vekt_reps |
| Lat Pulldown | Nedtrekk | kabel | vekt_reps |
| Neutral Grip Lat Pulldown | Nedtrekk, nøytralt grep ★ (alternativ til pull-ups) | kabel | vekt_reps |
| Close-Grip Lat Pulldown | Nedtrekk, smalt grep ⚠ | kabel | vekt_reps |
| Wide-Grip Lat Pulldown | Nedtrekk, bredt grep ⚠ | kabel | vekt_reps |
| Omni Grip Lat Pulldown | Nedtrekk, omni-grep ⚠ | kabel | vekt_reps |
| Neutral Grip Pull-Up | Pull-ups, nøytralt grep ★ | kroppsvekt | reps |
| Chinup | Chin-ups | kroppsvekt | reps |
| Assisted Pull-Up | Assistert pull-up | maskin | assistert |
| Hammer Strength Iso-Lateral Row | Bryststøttet roing (maskin) ★ | maskin | vekt_reps |
| Chest Supported Row Machine | Bryststøttet roing, annen maskin ⚠ | maskin | vekt_reps |
| Chest Supported Row | Bryststøttet roing (benk) | manualer | vekt_reps |
| Seated Cable Row | Sittende roing (kabel) | kabel | vekt_reps |
| Close-Grip Seated Cable Row | Sittende roing, smalt grep ⚠ | kabel | vekt_reps |
| Machine Row · Machine Low Row | Roing (maskin) ⚠ | maskin | vekt_reps |
| Diverging Seated Row | Sittende roing (diverging) | maskin | vekt_reps |
| One-Arm Dumbbell Row | Enarms manualroing | manualer | vekt_reps |
| T-Bar Row | T-bar-roing | stang | vekt_reps |
| Barbell Row | Stangroing | stang | vekt_reps |
| Cable Rope Straight Arm Pull Down | Straight arm pulldown (tau) ★ | kabel | vekt_reps |
| Dumbbell Curl | Bicepscurl (manualer) | manualer | vekt_reps |
| Hammer Curl | Hammercurl ★ | manualer | vekt_reps |
| Preacher Curl Machine | Preacher curl (maskin) ★ | maskin | vekt_reps |
| Hammer Strength Seated Bicep Curl | Bicepscurl (Hammer Strength) | maskin | vekt_reps |
| Cable Biceps Curls | Bicepscurl (kabel) | kabel | vekt_reps |
| Squat | Knebøy (stang) ★ | stang | vekt_reps |
| Paused Squats | Knebøy med pause | stang | vekt_reps |
| Hack Squat | Hack squat | maskin | vekt_reps |
| Bulgarian Split Squat | Bulgarsk utfall | manualer | vekt_reps |
| Leg Press | Beinpress ★ | maskin | vekt_reps |
| Single Leg Machine Press · Single-Leg Press · Hammer Strength Leg Press Single Leg | Beinpress, ett bein ⚠ | maskin | vekt_reps |
| Leg Extension | Beinspark ★ | maskin | vekt_reps |
| Single-Leg Extension | Beinspark, ett bein | maskin | vekt_reps |
| Romanian Deadlift | Rumensk markløft ★ | stang | vekt_reps |
| Paused Barbell RDL | Rumensk markløft med pause | stang | vekt_reps |
| Deadlift | Markløft | stang | vekt_reps |
| Booty Builder | Hip thrust (maskin) | maskin | vekt_reps |
| Lying Leg Curl | Liggende lårcurl ★ | maskin | vekt_reps |
| Lying Hamstring Curl Single Leg · Single Leg Legcurl Machine | Liggende lårcurl, ett bein ⚠ | maskin | vekt_reps |
| Seated Leg Curl | Sittende lårcurl | maskin | vekt_reps |
| Seated Hip Abduction | Hofteabduksjon (maskin) | maskin | vekt_reps |
| Seated Calf Raise | Sittende tåhev | maskin | vekt_reps |
| Calf Press On Leg Press · Leg Press Toe Press | Tåhev i beinpress (samme øvelse) | maskin | vekt_reps |
| Calf Stretch | Leggstrekk | annet | tid |
| Kneeling Cable Crunch | Kabelcrunch ★ | kabel | vekt_reps |
| Abdominal Crunch Machine | Magecrunch (maskin) | maskin | vekt_reps |
| Cable Woodchopper | Vedhugger (kabel) | kabel | vekt_reps |
| Hanging Leg Raises | Hengende beinhev ⚠ (= programmets «hengende kneløft»?) | kroppsvekt | reps |
| Timed Treadmill | Løping på mølle | annet | tid |

Programøvelser uten historikk (opprettes nye): Stående tåhev, Trap
bar-markløft, Skrå benkpress (stang eller smith), Kabelflyes
(brystkryss) – og Hengende kneløft hvis den ikke er samme som
hengende beinhev.

Muskelgrupper per øvelse foreslås i implementeringsøkten.

## Rekkefølge (forslag til PR-er)

0. ✓ Vercel-region til Stockholm (`vercel.json`; var `iad1`).
1. ✓ Migrasjon (katalog + program + logg), `database.types.ts`,
   domenetyper, datalag `src/lib/data/workouts.ts` (erstatter mocken –
   dashbordet og `/styrke` viser «Ingen økter ennå» til importen), ren
   logikk i `src/lib/trening.ts`. Programtypene og -lesingen i datalaget
   kommer med første konsument (PR 3).
   **Importregel fastsatt i PR 1:** Gravitus-økter uten varighet får
   `ended_at = started_at`; `oktVarighetMin` viser dem som ukjent varighet
   (null), ikke «1 min».
2. `/trening/importer` + import av historikken.
3. `/trening` + pågående økt («Gjenta økt»/tom økt, mål-RPE per øvelse,
   optimistisk avhuking, hviletimer, skivekalkulator, Wake Lock,
   sammendrag med anstrengelse 1–10). Migrasjon:
   `workout_exercises.target_rpe` + `workouts.effort`. `/styrke` →
   `/trening`.
4. Historikk + fremgang.
5. PARKERT: program (mal + kjøring, `program_runs`), programsiden,
   spørreskjemaet og Claude-generering (alternativ A).
6. Senere: løpemodul (`program_day_variants`, logging av tid/distanse),
   Claude API (alternativ B), Apple Health (`workouts.effort` → Workout
   Effort).

## Åpne spørsmål

1. **Sammenslåinger** i mappingtabellen (⚠-radene) – må avklares før
   importen (PR 2).

Avklart 8. des 2026: «neste i rekkefølgen» (gjelder når programmet
kommer), startdato velges av brukeren per programkjøring, hengende
kneløft = hengende beinhev, `/styrke` → `/trening`.
