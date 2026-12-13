# Product

<!-- impeccable:product-schema 1 -->

## Platform

ios

## Users
People who menstruate and want to track their period without handing health data to a company. For now the audience is a class: the app is presented live in the iPhone simulator as a proof of concept.

## Product Purpose
A private period tracker modeled on the core of Euki: log period days and symptoms with a few taps, see when the next period is likely, see the cycle's phases, and export your own data. It's a proof of concept for a class demo, not a product that will ship. Success means a smooth live demo that makes "nothing leaves the phone" visible and believable.

## Positioning
Every number is computed on the phone, from the user's own entries. There's no account, no server, no cloud and no network requests, and the app explains how each estimate is made.

## Operating Context
- Shown live on a projector, in the iOS Simulator, through Expo Go.
- Runs on 6 months of seeded demo data for one fictional user (`src/seed.ts`).
- Data lives in AsyncStorage on the device. Export goes through the iOS share sheet.

## Capabilities and Constraints
- Log flow (spotting/light/medium/heavy), cramps, headache, bloating, breast tenderness, mood and energy.
- Predicts the next period as a window (mean of the last ≤6 cycles, or a manual override). Ovulation is estimated as 14 days before the next period.
- Phases (menstrual, follicular, ovulatory, luteal) are estimates. Hormone curves are a typical textbook pattern scaled to the user's average cycle, never measured.
- Not birth control. The app must say so wherever it shows fertile-window information.
- Expo SDK 58 in Expo Go, so only Expo-bundled native modules can be used.

## Brand Commitments
- Working name: Pillars. Tessera, Mosaic and Tile are also under consideration.
- The visual references in `../visual/` are binding. They are Euki's tracking, calendar and analytics screens, a phase illustration and a hormone-level chart.
- The font is Figtree (chosen by the user, 2026-12-13).

## Evidence on Hand
- All data is synthetic demo data. There are no real users, testimonials or clinical validation, so none may be claimed.
- Wireframes: `../Tessera modular private health tracker-png/` (superseded visually by `../visual/`).

## Product Principles
1. Privacy you can see: show where the data lives and how every number was computed.
2. Low friction: one tap per answer, no required free text.
3. Honest estimates: windows instead of single dates, "estimate" labels, no fertility promises.
4. Function over polish until the demo works end to end.
