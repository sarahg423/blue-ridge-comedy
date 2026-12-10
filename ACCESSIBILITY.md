# Accessibility

Checked with axe-core through Playwright on every page at 1440px and 390px, then checked by hand: contrast, focus, the skip link, headings, alt text, form labels, the Kit messages, tap size, reduced motion, 320px reflow, language, titles, and images that contain text.

Pages: home, classes, events, festival, Sudden Jest, about, Blue Ridge Comedy Club, Book Shawn Carter, thanks, 404.

Results: `/opt/cursor/artifacts/axe-before.json` and `/opt/cursor/artifacts/axe-after.json`. After the fixes, axe reports no violations on any page at either width.

## Fixed

| Issue | Where | Fix |
| --- | --- | --- |
| Button text turned electric blue, including after a visit | `.prose a` in `site.css`, and the browser’s visited-link color on every `a.btn` | Prose link color no longer applies to `.btn`. Each variant sets its own color for link, visited, hover, focus, and active. Primary is ink on hot pink (5.3:1). Ghost is white on electric blue (6.45:1). Subscribe is paper on ink (16:1). |
| Menu control failed the label check on desktop, and focus could land on a hidden checkbox | Header, 1440px | The checkbox is a Menu button with `aria-expanded` and `aria-controls`. On wide screens the button is `display: none`, so it leaves the tab order. The nav stays visible. |
| “Get the dates” sat outside any landmark | Footer signup on every page except home | The block is inside the `footer` landmark. |
| Kit success and error were not an explicit live region | Newsletter form | The status has `role="status"`, `aria-live="polite"`, and `aria-atomic="true"`, and stays in the accessibility tree. |
| Hot-pink notes on paper were about 3:1 | Stamps, kickers, “class size is limited!”, and the fact marks | Those words are ink. Pink is only the underline or the circle around the price. |
| Some links were shorter than 44px | Footer links, Show email, card “more” links | Minimum height 44px. Buttons stay at least 48px and wrap instead of overflowing. |
| Classes banner was a picture of text | `/classes/` | Replaced with a live heading, the line “Taught by comedian Shawn Carter!”, a full-color photo, and a Register today button. |
| Photos of people were tinted and halftoned | Shawn’s teacher card, the crowd card, and the stage card on the home page | Full color. The pink is only the card behind Shawn’s photo. |
| Cut-out ransom letters and Sedgwick Ave Display were hard to read | Home headline and every display heading | One face, Shantell Sans. Body stays Patrick Hand at 21px. Caveat Brush is only for notes, stamps, and the Menu button. Londrina Solid and Special Elite are no longer loaded. |
| A 320px-wide window could scroll sideways | Fact list and long buttons | The list and buttons stay within the viewport. Checked: no horizontal overflow on any page at 320px. |
| Border wobble kept moving for people who ask for less motion | Rough-edge filter | The redraw stops under `prefers-reduced-motion: reduce`. Hover motion is turned off there too. The black band is a static strip, not a moving ticker. |

## Still open

- The Sudden Jest title card is a graphic that includes the show name. The page heading also says “Sudden Jest”, so the name is not only inside the image.
- The circular logo artwork includes the words “Blue Ridge Comedy”. The header prints that name beside it, and the image’s alt text is empty so it is not read twice.
- Album covers include their titles as part of the artwork. The same titles are in the headings next to the covers.
- Contact and booking errors are the browser’s own validation. Each field has a visible label. The only custom message is the Kit signup line.
- The older mic photo already has the logo and the purple “Comedy Classes” lettering baked into the file, so the new classes banner uses the clean portrait instead of that file.
