# Frontend Mentor - Body Mass Index calculator solution

This is a solution to the [Body Mass Index calculator challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/body-mass-index-calculator-brrBkfSz1T). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Decisions the design left open](#decisions-the-design-left-open)
  - [Accessibility trade-offs](#accessibility-trade-offs)
  - [What I learned](#what-i-learned)
  - [Accessibility checks](#accessibility-checks)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A BMI calculator in metric or imperial units that shows the score, the weight class and the healthy weight range as you type. Built as part of Frontend Mentor's Introduction to web accessibility path and reviewed against WCAG 2.2 AA, with one known exception where the design's own colours fall short (see [Accessibility trade-offs](#accessibility-trade-offs)).

### The challenge

Users should be able to:

- Select whether they want to use metric or imperial units
- Enter their height and weight
- See their BMI result, with their weight classification and healthy weight range
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page

### Screenshot

![The page at 1440px: the hero title on a light-blue gradient, and the calculator with Metric selected, 185 cm and 80 kg entered, and a blue result panel reading Your BMI is 23.4, a healthy weight, ideal weight between 63.3kgs and 85.2kgs](./screenshots/desktop-metric.jpg)

![The calculator at 1440px with Imperial selected: 5 ft 11 in and 11 st 4 lbs, and a result of 22.0 with an ideal weight between 9st 6lbs and 12st 10lbs](./screenshots/desktop-imperial.jpg)

<img src="./screenshots/mobile-welcome.jpg" alt="The page on a 375px phone before any input: centred title, the calculator with empty height and weight fields showing 0, and a Welcome panel asking for height and weight." width="375">

### Links

- Solution URL: [BMI calculator on Frontend Mentor](https://www.frontendmentor.io/solutions/bmi-calculator-live-result-unit-conversion-sass-vanilla-js-U_xqyuST5O)
- Repository URL: [github.com/Avi-E-Koenig/bmi-calculator](https://github.com/Avi-E-Koenig/bmi-calculator)
- Live Site URL: [avi-e-koenig.github.io/bmi-calculator](https://avi-e-koenig.github.io/bmi-calculator/)

## My process

Colours, type, spacing and the radio and field states come from the Figma file. Positions were compared with the Figma frames at 375px, 768px and 1440px, in the empty, metric and imperial states.

### Built with

- Semantic HTML5: labelled `<section>`s, native radio buttons in a `<fieldset>`, `<label>`s for every input, and lists for the tips and the limitation cards
- CSS Grid and Flexbox, mobile first, with `em` breakpoints (48em, 75em) so the layout follows the user's text size
- Sass (modules and tokens)
- Plain JavaScript in two ES modules: [`js/bmi.js`](./js/bmi.js) holds the maths and conversions as pure functions; [`js/main.js`](./js/main.js) wires them to the page
- Unit tests with Node's built-in `node:test`, run in the deploy workflow before every build
- Inter 4, self-hosted (variable weight, latin subset, SIL Open Font License)
- GitHub Actions to test, build and deploy to GitHub Pages

### Running it locally

The compiled CSS goes to `build/`. Browsers block ES modules on `file://`, so it needs a local server:

```bash
npm ci
npm run build
npm test
npm run serve
```

### Decisions the design left open

- **No Calculate button.** The design has none, so the result updates as you type. That also means nothing is ever submitted, so the calculator is a `<section>` named by its heading, not a `<form>`.
- **When the result appears:** the Welcome panel stays until height and weight are both valid numbers above zero. Clear a field or type 0 and Welcome comes back.
- **Switching units converts what you typed** instead of clearing it: 185 cm and 80 kg become 6 ft 1 in and 12 st 8 lbs, and back. Inches and pounds are rounded, and 12 in or 14 lbs carry over to the next foot or stone.
- **Inside an imperial pair, an empty field counts as 0,** so "6 ft" with no inches works.
- **The class follows the number you see.** A BMI of 24.96 shows as 25.0, so it reads "overweight", not "a healthy weight".
- **Imperial ranges drop the part-pound** (9st 6.65lbs → "9st 6lbs"): that's what the design's 5 ft 11 in example shows. Metric ranges round to one decimal, as in the design.
- **Screen readers hear the result once you stop typing.** The visible result changes on every keystroke; a hidden status line repeats it one second after the last one, so a screen reader reads "Your BMI is 23.4. Your BMI suggests you're a healthy weight…" once instead of at every digit.
- **Units:** the visible "cm", "ft" and so on are tied to their inputs, with the full word for screen readers ("ft (feet)"). Each imperial pair is a `<fieldset>` with Height or Weight as its legend. One Figma frame labels both pairs "Height"; the second is Weight here.
- **Added: a focus ring.** The design's Active field state is a blue border; the field gets that on hover, and on focus a second pixel of blue around the whole box. Radios get a blue outline.
- **A hidden heading for the tips** ("Tips for a healthy weight"), so the three tips sit under their own `<h2>` in the heading outline.
- **Inter 4 instead of the starter's Inter 3.** Inter 3 runs about 1.5% wider and broke the hero text on different words from the design.

### Accessibility trade-offs

- **The hero paragraph on phones and tablets: grey on the light-blue gradient falls to 4.17:1** where the gradient is darkest, at the right end of the lines, under the 4.5:1 that WCAG 1.4.3 Contrast (Minimum) asks for. Most of the paragraph is above 4.5:1, and on desktop the text ends before the gradient gets that dark (4.51:1 at worst). This is the design's own colour, kept as designed.

### What I learned

**A `<form>` with no submit button is the wrong element.** My first version was a form, and html-validate flagged it against WCAG technique H32. Nothing here is submitted: it's a live calculator. A labelled section keeps it a landmark without promising a submit.

**Keeping the maths away from the DOM made it testable.** Both worked examples from the design (23.4 metric, 22.0 imperial with "9st 6lbs - 12st 10lbs") are unit tests, and so are the class boundaries and the rounding and carry rules:

```js
test('classification uses the rounded BMI shown on screen', () => {
  const bmi = calculateBmi(24.96, 1);
  assert.equal(formatBmi(bmi), '25.0');
  assert.equal(classify(bmi), 'overweight');
});
```

**200% text needs px for the frames around text.** At a 32px default font, the hero, card and field paddings in rem doubled too and left the inputs no room on a 320px screen. The insets are px now, the large titles are capped with `min(rem, vw)`, and the unit options and imperial pairs wrap when they no longer fit.

**A legend ignores flex gap.** The imperial fieldsets lay out as blocks, with a margin under the legend instead.

### Accessibility checks

- Keyboard and mouse, scripted, in Chromium, Firefox and WebKit: Tab order, arrow keys between the unit radios, typing both systems' values, the design's two examples, the Welcome fallback on empty or zero input, the conversions in both directions, the class boundaries, and the delayed announcement.
- axe-core (WCAG 2.2 A/AA and best practices) at 1440px and 375px, empty, with a metric result and with an imperial result: no violations. axe can't read colours over the gradient, so those were measured by hand (above).
- html-validate: no errors.
- A sweep from 320px to 1920px, landscape phones, 200% and 400% zoom, and 200% text, in both unit systems: no overflow.

### Continued development

- Test with a real screen reader (NVDA and VoiceOver), not only in scripted checks.
- Explain impossible values (say, 5 cm tall) instead of showing their BMI.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose the stack (Sass and plain JavaScript) and how switching units behaves. Claude imported the Figma file, read the values from it, and drafted the markup, Sass, JavaScript, tests and this README.
- Scripted checks compared the build with the Figma frames, ran the calculator by keyboard in three browser engines, ran axe-core in each state, and swept screen sizes, zoom and text size.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
