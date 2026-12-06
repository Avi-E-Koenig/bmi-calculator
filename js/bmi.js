// BMI maths and unit conversions. Pure functions: no DOM, so node:test can cover them.

export const CM_PER_INCH = 2.54;
export const INCHES_PER_FOOT = 12;
export const KG_PER_POUND = 0.45359237;
export const POUNDS_PER_STONE = 14;

// Healthy weight band from the brief: BMI 18.5 to 24.9
export const HEALTHY_MIN = 18.5;
export const HEALTHY_MAX = 24.9;

/** BMI = weight (kg) / height (m)², rounded to one decimal as the design shows it. */
export function calculateBmi(weightKg, heightM) {
  return roundTo(weightKg / heightM ** 2, 1);
}

/**
 * Weight classification from the brief's ranges.
 * Takes the rounded BMI, so the class always agrees with the number on screen.
 */
export function classify(bmi) {
  if (bmi < HEALTHY_MIN) return 'underweight';
  if (bmi < 25) return 'a healthy weight';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

/** Healthy weight range in kg for a height in metres. */
export function healthyRangeKg(heightM) {
  return [HEALTHY_MIN * heightM ** 2, HEALTHY_MAX * heightM ** 2];
}

export function feetInchesToMetres(feet, inches) {
  return ((feet * INCHES_PER_FOOT + inches) * CM_PER_INCH) / 100;
}

export function stonesPoundsToKg(stones, pounds) {
  return (stones * POUNDS_PER_STONE + pounds) * KG_PER_POUND;
}

/** Centimetres → whole feet + inches, inches rounded (5ft 12in carries to 6ft 0in). */
export function cmToFeetInches(cm) {
  const totalInches = Math.round(cm / CM_PER_INCH);
  return { feet: Math.floor(totalInches / INCHES_PER_FOOT), inches: totalInches % INCHES_PER_FOOT };
}

/** Kilograms → whole stones + pounds, pounds rounded (same carry rule). */
export function kgToStonesPounds(kg) {
  const totalPounds = Math.round(kg / KG_PER_POUND);
  return { stones: Math.floor(totalPounds / POUNDS_PER_STONE), pounds: totalPounds % POUNDS_PER_STONE };
}

/** "63.3kgs - 85.2kgs" (design format). */
export function formatRangeKg([min, max]) {
  return `${roundTo(min, 1).toFixed(1)}kgs - ${roundTo(max, 1).toFixed(1)}kgs`;
}

/**
 * "9st 6lbs - 12st 10lbs". Pounds are truncated, not rounded: that is what
 * the design's example gives for 5ft 11in (9st 6.65lbs - 12st 10.53lbs).
 */
export function formatRangeStones([minKg, maxKg]) {
  const format = (kg) => {
    const totalPounds = Math.floor(kg / KG_PER_POUND);
    return `${Math.floor(totalPounds / POUNDS_PER_STONE)}st ${totalPounds % POUNDS_PER_STONE}lbs`;
  };
  return `${format(minKg)} - ${format(maxKg)}`;
}

/** BMI shown with one decimal even when whole ("22.0"). */
export function formatBmi(bmi) {
  return bmi.toFixed(1);
}

export function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
