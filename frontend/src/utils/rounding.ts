const POUNDS_TO_KILOGRAMS_NUMERATOR = 45359237n;
const POUNDS_TO_KILOGRAMS_DENOMINATOR = 100000000n;

interface DecimalRatio {
  negative: boolean;
  numerator: bigint;
  denominator: bigint;
}

function parseDecimalRatio(value: number): DecimalRatio {
  if (!Number.isFinite(value)) {
    throw new RangeError("Weight values must be finite numbers.");
  }

  const negative = value < 0 || Object.is(value, -0);
  const raw = Math.abs(value).toString().toLowerCase();
  const [coefficient, exponentPart] = raw.split("e");
  const exponent = exponentPart ? Number(exponentPart) : 0;
  const [whole, fraction = ""] = coefficient.split(".");
  const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, "") || "0";
  const scale = fraction.length - exponent;

  let numerator = BigInt(digits);
  let denominator = 1n;
  if (scale > 0) {
    denominator = 10n ** BigInt(scale);
  } else if (scale < 0) {
    numerator *= 10n ** BigInt(-scale);
  }

  return { negative, numerator, denominator };
}

function roundRatioTo2AwayFromZero(ratio: DecimalRatio): number {
  const scaledNumerator = ratio.numerator * 100n;
  const quotient = scaledNumerator / ratio.denominator;
  const remainder = scaledNumerator % ratio.denominator;
  const rounded = remainder * 2n >= ratio.denominator ? quotient + 1n : quotient;
  const sign = ratio.negative && rounded !== 0n ? "-" : "";
  const whole = rounded / 100n;
  const fraction = (rounded % 100n).toString().padStart(2, "0");
  return Number(`${sign}${whole.toString()}.${fraction}`);
}

export function roundTo2AwayFromZero(n: number): number {
  return roundRatioTo2AwayFromZero(parseDecimalRatio(n));
}

export function lbToKg(lb: number): number {
  const ratio = parseDecimalRatio(lb);
  return roundRatioTo2AwayFromZero({
    negative: ratio.negative,
    numerator: ratio.numerator * POUNDS_TO_KILOGRAMS_NUMERATOR,
    denominator: ratio.denominator * POUNDS_TO_KILOGRAMS_DENOMINATOR,
  });
}

export function kgToLb(kg: number): number {
  const ratio = parseDecimalRatio(kg);
  return roundRatioTo2AwayFromZero({
    negative: ratio.negative,
    numerator: ratio.numerator * POUNDS_TO_KILOGRAMS_DENOMINATOR,
    denominator: ratio.denominator * POUNDS_TO_KILOGRAMS_NUMERATOR,
  });
}
