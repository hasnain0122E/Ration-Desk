# Spec: Screens and look (UI)

- Feature: 05 UI
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The four features work, but their screens are plain unstyled pages. Volunteers sit at a laptop with a queue of families, so the screens must be quick to read, easy to hit and clear about what happened. This feature gives all five screens one look and one set of controls. It changes no business rule.

## 2. User stories
- As a volunteer, I want to move between the screens from anywhere, so that I never hunt for a link.
- As a volunteer, I want the result of giving ration to be obvious at a glance, so that I can serve the next family quickly.
- As a volunteer, I want wrong details explained next to the form, so that I can fix them at once.
- As a volunteer, I want to see which items are running low, so that I can ask for stock before it runs out.
- As a supervisor, I want the monthly report to be easy to read, so that I can report our work.

## 3. Rules
- U1: Every screen has the same navigation, with the current screen marked, and the same page heading style.
- U2: Buttons, text boxes, selects, messages and tables look and behave the same on every screen.
- U3: Success, refusal, warning and information messages differ by words and an icon as well as colour.
- U4: Slip numbers and hidden CNICs are shown in one recognisable "plate" style.
- U5: Stock shows each item with its amount, its unit and a bar of about how many large packages it covers, and marks low items in words.
- U6: While saved data is loading, a screen shows a loading placeholder, not an empty page.
- U7: Every control can be used with the keyboard and shows a clear focus mark.
- U8: Screens work from a 360 px wide phone to a wide desktop, with no sideways scrolling of the page.
- U9: The home page shows the four tasks in order of use, and a short summary of this month: families registered, rations given and items running low.
- U10: Nothing in the screens changes what is saved, what is refused, or the words of the refusal messages.

## 4. Acceptance criteria
All are checked by hand in the browser, because the test tools cannot open a page. The 195 existing tests must still pass.

- U1-a: Given any screen, then the navigation shows Home, Give ration, Register a family, Stock and Monthly report, and the current one is marked.
- U2-a: Given any two screens, then their buttons and text boxes have the same shape, size and colours.
- U3-a: Given a ration is given, then a success message with a tick icon and the words "Ration given" is shown.
- U3-b: Given a refusal, then a message with a warning icon and the reason from the rules is shown.
- U4-a: Given a slip or a CNIC is shown anywhere, then it is in the plate style and the CNIC is hidden like 42101-*******-1.
- U5-a: Given the stock screen, then every one of the 5 items shows amount, unit and bar, and low items also say "Running low".
- U6-a: Given the stock or report screen is opening, then a loading placeholder shows before the data.
- U7-a: Given only the Tab and Enter keys, then a family can be registered and ration can be given.
- U8-a: Given a window 360 px wide, then no screen scrolls sideways and nothing is cut off.
- U9-a: Given the home page, then the four tasks and the three summary figures are shown.
- U10-a: Given `npm test`, then all 195 tests pass, and the refusal words on screen are the words of the rules.

## 5. Edge cases
- Very long names must wrap and never push the page wider.
- A month with nothing to show still shows every area and item.
- Reduced-motion settings switch off all movement.

## 6. Not included
- Urdu or right-to-left text
- Dark mode
- Printing
- Logo, photographs or brand colours from the client (none exist)

## 7. Questions and client answers
The client was not asked. These were decided in the project.

| Question | Decision |
|---|---|
| Which device? | Laptop or desktop first, phone and tablet must still work. |
| Which language? | English only. |
| What matters most? | Speed for volunteers: Give ration and Register first. |
| Which look? | A harbour look for Karachi: deep teal navigation, container-red and ochre signals. |

## 8. Change log
- v1 (2026-12-15): first version.
