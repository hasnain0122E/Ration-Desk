# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Volunteers at a welfare desk in Karachi. They sit at a laptop or desktop with a keyboard and mouse, often with a queue of families waiting. Their jobs: register families, add stock when it arrives, and give out monthly ration. A supervisor checks difficult cases (families in review) and uses the monthly report to see how many families were helped and who was missed.

## Product Purpose
Ration Desk replaces a paper register and WhatsApp. It stops families collecting ration twice, warns before stock runs out, and shows at month end how many families were helped. Success: a volunteer can register a family or give ration quickly and without mistakes, and the supervisor can trust the report.

## Positioning
A small desk tool built around the desk's own rules: one ration per family per month, packages by family size, and decisions by income per person. It is not a general charity or inventory system.

## Operating Context
- Used in person at the desk, one family at a time, in monthly distribution days.
- Data is saved in the browser on the desk's own device (no server or login in this version).
- Features: Families (register, check eligibility), Stock (5 items, low-stock warning), Distribution day (give ration, slip numbers), Monthly report (screen and CSV download).
- Screens: Home, Register a family, Stock, Give ration, Monthly report.

## Capabilities and Constraints
- Next.js (App Router), TypeScript, no new packages without asking.
- Business rules live in `lib/ration-desk.ts`; screens only call them and never repeat a rule.
- The full CNIC is never shown on screen or in the downloaded file: it appears as 42101-*******-1.
- English only for this version. Decided: no Urdu text now.
- Item units: flour, rice, sugar and daal in kg, oil in litres.
- Not included in this version: editing or deleting families, SMS or WhatsApp, printing, login.

## Evidence on Hand
Only made-up names, CNICs and phone numbers are used. There is no logo, brand colour or photograph. Do not invent any.

## Product Principles
- Speed at the desk first: the common task (give ration) takes the fewest steps and reads at a glance.
- A refusal is as clear as a success, and it says why in plain words.
- Never expose personal data: hidden CNICs everywhere.
- Plain words, short sentences, written for tired volunteers, not experts.

## Accessibility & Inclusion
Volunteers have mixed computer experience. Text must be easy to read at normal desk distance, buttons easy to hit, and nothing may depend on colour alone (for example, a low-stock warning also uses words).
