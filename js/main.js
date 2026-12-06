import {
  calculateBmi,
  classify,
  cmToFeetInches,
  feetInchesToMetres,
  formatBmi,
  formatRangeKg,
  formatRangeStones,
  healthyRangeKg,
  kgToStonesPounds,
  roundTo,
  stonesPoundsToKg,
} from './bmi.js';

const ANNOUNCE_DELAY_MS = 1000; // wait for typing to pause before the screen reader speaks

const calculator = document.querySelector('#calculator');
const field = (id) => calculator.querySelector(`#${id}`);
const fields = {
  heightCm: field('height-cm'),
  weightKg: field('weight-kg'),
  heightFt: field('height-ft'),
  heightIn: field('height-in'),
  weightSt: field('weight-st'),
  weightLbs: field('weight-lbs'),
};
const selectedUnits = () => calculator.querySelector('input[name="units"]:checked').value;
const groups = {
  metric: calculator.querySelector('.calculator__fields--metric'),
  imperial: calculator.querySelector('.calculator__fields--imperial'),
};
const welcome = calculator.querySelector('.result__welcome');
const score = calculator.querySelector('.result__score');
const output = {
  bmi: calculator.querySelector('[data-bmi]'),
  classification: calculator.querySelector('[data-classification]'),
  range: calculator.querySelector('[data-range]'),
};
const announcer = calculator.querySelector('[data-announcer]');
let announceTimer;

/** Number in a field, or null when it is empty, not a number or negative. */
function readNumber(input) {
  const value = input.valueAsNumber;
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * A two-field measurement (ft + in, st + lbs). One empty field counts as 0,
 * so "6 ft" alone works; both empty, or any invalid value, gives null.
 */
function readPair(major, minor) {
  if (major.value === '' && minor.value === '') return null;
  const values = [major, minor].map((input) => (input.value === '' ? 0 : readNumber(input)));
  return values.includes(null) ? null : values;
}

/** Height (m) and weight (kg) from the visible fields, or null while incomplete. */
function readMeasurements(units) {
  if (units === 'metric') {
    const cm = readNumber(fields.heightCm);
    const kg = readNumber(fields.weightKg);
    return cm && kg ? { heightM: cm / 100, weightKg: kg } : null;
  }
  const height = readPair(fields.heightFt, fields.heightIn);
  const weight = readPair(fields.weightSt, fields.weightLbs);
  if (!height || !weight) return null;
  const heightM = feetInchesToMetres(...height);
  const weightKg = stonesPoundsToKg(...weight);
  return heightM > 0 && weightKg > 0 ? { heightM, weightKg } : null;
}

function render() {
  const units = selectedUnits();
  const measurements = readMeasurements(units);

  welcome.hidden = Boolean(measurements);
  score.hidden = !measurements;
  clearTimeout(announceTimer);
  if (!measurements) {
    announcer.textContent = '';
    return;
  }

  const bmi = calculateBmi(measurements.weightKg, measurements.heightM);
  const range = healthyRangeKg(measurements.heightM);
  output.bmi.textContent = formatBmi(bmi);
  output.classification.textContent = classify(bmi);
  output.range.textContent = units === 'metric' ? formatRangeKg(range) : formatRangeStones(range);

  announceTimer = setTimeout(() => {
    announcer.textContent = `Your BMI is ${output.bmi.textContent}. ${score.querySelector('.result__summary').textContent.replace(/\s+/g, ' ').trim()}`;
  }, ANNOUNCE_DELAY_MS);
}

/** Show one unit system's fields, carrying over whatever was typed in the other. */
function switchUnits(units) {
  calculator.dataset.units = units;
  if (units === 'imperial') {
    const cm = readNumber(fields.heightCm);
    const kg = readNumber(fields.weightKg);
    if (cm !== null) setPair(fields.heightFt, fields.heightIn, cmToFeetInches(cm), 'feet', 'inches');
    if (kg !== null) setPair(fields.weightSt, fields.weightLbs, kgToStonesPounds(kg), 'stones', 'pounds');
  } else {
    const height = readPair(fields.heightFt, fields.heightIn);
    const weight = readPair(fields.weightSt, fields.weightLbs);
    if (height) fields.heightCm.value = Math.round(feetInchesToMetres(...height) * 100);
    if (weight) fields.weightKg.value = roundTo(stonesPoundsToKg(...weight), 1);
  }
  groups.metric.hidden = units !== 'metric';
  groups.imperial.hidden = units !== 'imperial';
  render();
}

function setPair(major, minor, value, majorKey, minorKey) {
  major.value = value[majorKey];
  minor.value = value[minorKey];
}

calculator.addEventListener('change', (event) => {
  if (event.target.name === 'units') switchUnits(event.target.value);
});
calculator.addEventListener('input', (event) => {
  if (event.target.name !== 'units') render();
});

// Restore the state a browser may have kept on reload or back navigation
switchUnits(selectedUnits());
