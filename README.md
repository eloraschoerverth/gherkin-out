# Gherkin Out

A small web app for iPhone to track weight training, other workouts and protein. The focus is building muscle, not losing weight. The mascot is a pickle named Gherki.

- **Today:** week overview, start a workout, log an activity, add protein
- **Plan:** routines and a repeating week
- **Exercises:** 51 animated how-tos, your own exercises
- **Progress:** monthly pickle jar and calendar, weekly sets per muscle, minutes, strength trend

All entries stay in the browser on the phone. There is no account or server, so save a backup now and then (Today → settings → Backup).

## Development

```sh
pnpm install
pnpm dev      # also reachable from a phone on the same Wi-Fi
pnpm test
pnpm build    # output in dist/
```

### Adding an exercise

- In the app: Exercises → New. Can borrow an existing animation.
- With its own animation: run `/add-exercise <name>` in Claude Code. It reads at least two sources, writes the steps, draws the pickle and checks the result. `/add-exercise verify <name>` checks an existing one.

Exercises live in `src/data/exercises.ts`. Each animation is two poses in `src/figure/figures.ts`; the figure moves between them.

## Apple Health

A web app can't read Health directly, so Settings → Import from Apple Health reads the export file of the Health app (zip or XML). It is unpacked on the phone, only workouts are kept, and repeated imports skip what is already there or was deleted.

## How numbers are worked out

- **Goals:** all empty until the user sets them
- **Minutes:** high-intensity types count double towards the goal, as in the WHO guideline of 150 moderate or 75 vigorous minutes
- **Protein goal:** the optional suggestion is lean mass from sex, height and weight (Boer formula), times 1.8-2.4 g per kg depending on the goal
- **Sets per muscle:** ticked sets, counted half for muscles that only assist
- **Strength trend:** estimated one-rep max (Epley) of the best set, over the last eight sessions
