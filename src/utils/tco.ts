export const tcoLimits = {
  monthlyTokens: 1_000_000,
  privateSetup: 1_000_000_000,
  privateMonthly: 1_000_000_000,
  privateRate: 1_000_000,
  covarSetup: 1_000_000_000,
  covarMonthly: 1_000_000_000,
  covarRate: 1_000_000,
} as const;

export type TcoField = keyof typeof tcoLimits;
export const tcoFields = Object.keys(tcoLimits) as TcoField[];
export interface TcoInputs extends Record<TcoField, number> {
  years: 1 | 3 | 5;
}

export function validTcoValue(field: TcoField, value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= tcoLimits[field];
}

export function calculateTco(input: TcoInputs) {
  if (![1, 3, 5].includes(input.years)) throw new RangeError('Unsupported TCO horizon.');
  for (const field of tcoFields) {
    if (!validTcoValue(field, input[field])) throw new RangeError(`Invalid TCO input: ${field}.`);
  }
  const months = input.years * 12;
  const privateFixed = input.privateSetup + months * input.privateMonthly;
  const covarFixed = input.covarSetup + months * input.covarMonthly;
  const privateUsage = months * input.monthlyTokens * input.privateRate;
  const covarUsage = months * input.monthlyTokens * input.covarRate;
  const privateTotal = privateFixed + privateUsage;
  const covarTotal = covarFixed + covarUsage;
  const savings = privateTotal - covarTotal;
  const rateDifference = input.covarRate - input.privateRate;
  const crossing = rateDifference === 0 ? null : (privateFixed - covarFixed) / (months * rateDifference);
  return {
    privateFixed, privateUsage, covarFixed, covarUsage, privateTotal, covarTotal, savings,
    savingsPercent: privateTotal > 0 ? savings / privateTotal * 100 : null,
    breakEvenTokens: crossing !== null && crossing >= 0 && crossing <= tcoLimits.monthlyTokens ? Math.max(0, crossing) : null,
    breakEvenOutsideRange: crossing !== null && crossing > tcoLimits.monthlyTokens,
    covarCheaperAbove: rateDifference < 0,
    equalAtAllVolumes: rateDifference === 0 && privateFixed === covarFixed,
  };
}
