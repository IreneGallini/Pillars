# Design critique of the Pillars prototype

This folder records how an AI design-critique skill was used to review the prototype, and what changed as a result.

| File | What it is |
|---|---|
| `SKILL.md` | The critique skill, copied unchanged from Anthropic's [knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) repo (`design/skills/design-critique/SKILL.md`, commit `ac1fedc`) |
| `SKILL-LICENSE.txt` | That repo's Apache 2.0 license, which covers `SKILL.md` |
| `CRITIQUE.md` | This file: the process, the findings and the fixes |
| `screenshots-before/` | iPhone 17 simulator screenshots taken before the critique |
| `screenshots-after/` | The current app, after the critique fixes **and** the round 2 restyle (see the bottom of this file) |

## Process

1. **Built first, critiqued second.** The prototype was built for function (period logging, prediction, phases, export), not for looks.
2. **Read the skill before using it.** `SKILL.md` contains no code. It's a checklist: first impression, usability, visual hierarchy, consistency, accessibility. It also gives a fixed output template and rules for good feedback (be specific, explain why, suggest a fix, say what works).
3. **Gave it context.** The screens were described as an early-stage prototype for a class demo of a private, on-device cycle tracker.
4. **Ran it on screenshots** of all five screens (`screenshots-before/`).
5. **Checked the claims that can be measured.** The colour-contrast findings were recomputed with the WCAG 2.1 contrast formula (AA requires 4.5:1 for normal text), instead of trusting estimates.
6. **Applied only the top 3 recommendations**, given the one-day deadline.
7. **Verified the result**: typecheck, 13 unit tests and new screenshots. Re-running the app also exposed a bug in the fake demo data, now fixed with its own test.

---

## The critique, as the skill produced it

### Overall Impression
It reads as a calm, trustworthy health app, and every screen is clear about what it's for. The biggest problem is that the most prominent button on Today is "My period started today", even when the user is on day 13. The second-biggest is low-contrast coloured text, which a projector will make worse.

### Usability
| Finding | Severity | Recommendation |
|---|---|---|
| The black "My period started today" button is the main action every day, though it's only relevant a few days a month. Tapping it by mistake starts a new cycle and changes every prediction. | 🔴 Critical | Make "Log today" the main button. Promote "Period started" only inside the predicted window or when late, and add an undo. |
| The calendar has black dots for symptom days with no legend entry. | 🟡 Moderate | Add a "Symptoms logged" entry to the legend. |
| Future days are light grey (#aaa), so they look broken rather than "not yet". | 🟢 Minor | Use the muted text colour at normal weight. |
| Logging saves on every tap, but nothing tells the user it saved. | 🟢 Minor | Change "Done" to "Saved ✓ Done", or show a brief confirmation. |

### Visual Hierarchy
- **What draws the eye first**: the pink cycle card on Today. That's right.
- **Reading flow**: cycle card, then phase, then two full-width buttons that compete with each other. The bottom ~30% of Today is empty.
- **Emphasis**: on Insights, the inactive phases fade to 55% opacity, so three-quarters of the phase list is hard to read. On the cycle-length chart, the "27" and "26" labels sit on the dashed average line and look crossed out.

### Consistency
| Element | Issue | Recommendation |
|---|---|---|
| Colour meaning | Red means "period" everywhere except the Today ring, where it means "progress through the cycle". | Use the 4-colour phase wheel from Insights in a smaller size on Today. |
| Two rings | The Today ring and the Insights wheel look alike but mean different things. | Use the same wheel on both screens. |
| Dates | "27–31 Dec" on Today and "29 December" on Calendar. | Use one short format everywhere. |
| Labels | Mood says "Okay" but Energy says "Ok". The symptom table headers are cut off ("Menst", "Ovula", "Lutea"). | Pick one spelling. Use the full phase names. |

### Accessibility
| Text | Ratio | AA (4.5:1) |
|---|---|---|
| Red on the pink card (#B84A32 on #F5E1DB) | 4.10:1 | ❌ fail |
| Green phase label on white (#6E9C7F) | 3.12:1 | ❌ fail |
| Yellow ovulatory text on white (#E2A93B) | 2.11:1 | ❌ fail |
| Grey body text on the background (#5F6662 on #F2F1EC) | 5.21:1 | ✅ pass |

- **Touch targets**: the chips and buttons are about 44pt and fine. The ± buttons on My data were 40pt, slightly under the 44pt guideline.
- **Text readability**: body text is 15–16pt. The 12pt percentages in the symptom table are the smallest text in the app.

### What Works Well
- The log screen has one tap per answer, grouped sections and no free text, which suits the low-friction goal.
- Every number explains itself, through "How this estimate is made", "Estimated from your last 6 cycles" and "Phase · estimate". That builds the trust the privacy story needs.
- My data says plainly where the data lives and how big it is, which works well as a presentation moment.
- Red always means "period" on the calendar, and the dashed predicted window matches the original wireframe.

### Priority Recommendations
1. **Change the Today buttons.** Make "Log today" the main button and show "Period started" only around the expected date. This prevents the one mistake that corrupts the data.
2. **Fix contrast.** Keep the bright phase colours for fills, but use darker versions for text.
3. **Tidy the Insights screen.** Move the chart labels off the average line, write the table headers out in full, and fade inactive phases less.

---

## What was changed

### Fix 1: Today buttons depend on where you are in the cycle
`pillars-app/app/(tabs)/index.tsx`
- **Most days:** the main button is **Log today**. A small link reads "Period started early? Log it".
- **Within 3 days of the predicted period, or late:** the main button is **My period started today**.
- **After logging a period today:** the screen shows "Period logged today · **Undo**".

This was tested for real during development: a stray tap on the old button moved the simulator from cycle day 13 to day 1. That's the exact failure the critique predicted, and the new undo link is what fixes it (`screenshots-after/today-simulator-period-logged.png`).

### Fix 2: Colours that pass contrast checks
`pillars-app/src/theme.ts` now keeps two sets of colours. The bright ones are for fills only, and darker `*Text` versions are for text:

| Use | Before | After | Ratio |
|---|---|---|---|
| Red text on pink card | #B84A32 (4.10) | #963722 | 5.82:1 ✅ |
| Follicular text | #6E9C7F (3.12) | #3F6B50 | 6.12:1 ✅ |
| Ovulatory text | #E2A93B (2.11) | #8A5A00 | 5.93:1 ✅ |
| Luteal text | #6B63A8 | #4E4690 | 8.07:1 ✅ |

These colours are used in the Today labels, the log screen ("Bleeding" label, selected Energy chip), the My data settings, and the Insights phase list and table. The ± buttons grew from 40pt to 44pt. "Ok" became "Okay".

### Fix 3: Insights readability
`pillars-app/app/(tabs)/insights.tsx`
- The cycle-length numbers sit inside the bars (white on red, 5.17:1), so the average line can't cross them.
- All four phases show at full strength. The current one gets a tinted background and "· you are here".
- The symptom table headers show the full names ("Menstrual", "Follicular", …). The tint is now behind the percentage instead of fading it, and the text is always dark.

### Found along the way: a bug in the fake data
The new table showed "Breast tenderness" 10% of the time in the follicular phase. The fake data only adds that symptom in the week before a period, so the number was wrong. The cause: the generator treated the current, unfinished cycle as 13 days long, so it thought a period was due and added premenstrual symptoms. It's fixed in `pillars-app/src/seed.ts`, and a new test checks that the symptom only appears in the luteal phase.

### Not done in round 1
The calendar legend entry for symptom dots, the future-day colour, a "saved" confirmation, the date-format mismatch, and using one ring on both Today and Insights. Round 2 resolved most of these; see below.

---

## Round 2: a new visual identity

After the critique fixes, the look still read as generic: a cream background, the system font and heavy black type. The visual direction was reset from the reference images in `../visual/`:
- **UI:** taken from Euki's tracking, calendar and analytics screens. White background, purple accents, lilac circles and pill buttons.
- **Colours:** the phase and hormone colours come from a cycle-phase illustration.
- **Chart:** a hormone-level chart is the model for the new Insights graph.

The restyle used a second design skill (Impeccable). It recorded the product context in `pillars-app/PRODUCT.md` and asked four questions (product framing, platform, font, chart behaviour).

What changed:
- **Font:** Figtree, in lighter weights.
- **Colours:** every text pairing was re-checked against WCAG AA. All text colours are now 5.9:1 or better. This replaces the round 1 colour table above.
- **Today:** a Mon–Sun row of day circles and the phase wheel. That also closes the "two rings" finding: Today now shows the wheel and Insights shows the hormone chart.
- **Calendar:** each day is a circle. The legend now includes symptoms and mood/energy, and future days use the muted text colour (two open findings from round 1).
- **Log:** round flow buttons with drawn droplets. The button now reads "Done tracking (n)", which confirms that the entries were saved.
- **Insights:** a hormone chart (estrogen, LH, FSH, progesterone) drawn over the phase domes from the illustration. The curves are stretched to the user's average cycle length, and the caption says the app doesn't measure hormones. Below it: Euki-style stat circles and a bar for each past cycle.

The skill's own rules also removed the small all-caps labels above headings and replaced text characters (‹ › ± ⚠️) with real icons.

Bugs found while checking round 2: the calendar showed 6 columns, because seven columns of 1/7 width added up to slightly over 100%. The chart's "Today" label was cut off at the left edge on day 1.

## Verification
- `npx tsc --noEmit`: no errors
- `npx jest`: 17 of 17 tests pass, including 4 for the hormone model (peak order, a luteal phase of about 14 days, values between 0 and 1)
- `screenshots-after/`:
  - **From the iPhone 17 simulator:** `calendar.png`, `data.png`, `insights-simulator.png`, `log.png` and `today-simulator-period-logged.png`. These show the simulator's real state at the time, with a period logged for today, which is why they show cycle day 1.
  - **From the web build in headless Chrome:** `today.png` (the clean demo data on day 13, showing "Log today" and "Period started early?") and `insights.png` (the whole Insights page in one image, which the simulator can't capture). Headless Chrome lays pages out at least 500px wide, so these show a slightly wider phone. Earlier captures at 393px cut off the right edge; these don't.
