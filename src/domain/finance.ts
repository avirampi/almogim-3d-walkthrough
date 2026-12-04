import type { InventoryUnit } from '../types/site';

export interface FinanceProfile {
  /** Available cash equity in ILS (הון עצמי זמין). */
  equity: number;
  /** Maximum comfortable monthly mortgage payment in ILS. */
  maxMonthly: number;
  /** Mortgage duration in years (typically 20, 25, or 30). */
  years: number;
  /** Blended annual mortgage interest rate in percent (e.g. 4.8). */
  annualRatePct: number;
  /** Construction indexation buffer % (מדד תשומות הבנייה — typically 3–5%). */
  indexBufferPct: number;
  /** Fixed closing extras (developer lawyer ~₪6k + moving/misc). */
  closingExtrasILS: number;
}

export const DEFAULT_FINANCE: FinanceProfile = {
  equity: 350_000,
  maxMonthly: 8_500,
  years: 25,
  annualRatePct: 4.8,
  indexBufferPct: 4,
  closingExtrasILS: 15_000,
};

export type BudgetFit = 'fit' | 'tight' | 'over' | 'unknown';

export interface UnitFinanceSummary {
  contractPrice: number;
  estimatedIndexedPrice: number;
  /** Effective cash needed: target-price minimum equity (100k floor / ~10-25% depending on appraisal) + closing. */
  minLegalEquity: number;
  loanAmount: number;
  monthlyPayment: number;
  ltvPct: number;
  fit: BudgetFit;
}

/** Standard monthly fixed-rate mortgage payment (PMT formula). */
export function calcMonthlyPayment(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const n = years * 12;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / n;
  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

/**
 * Estimates Mechir Matara (מחיר מטרה) financing for a unit.
 * In Mechir Matara, banks allow financing up to 75% of market appraisal (capped at ₪1.8M appraisal)
 * with a statutory minimum equity floor of ₪100,000 for eligible first-time buyers.
 * We conservatively estimate required cash as max(₪100,000, contractPrice * 0.15) + closing extras,
 * while computing the actual loan & monthly payment from the user's own available equity.
 */
export function evaluateUnitFinance(
  u: InventoryUnit,
  profile: FinanceProfile,
): UnitFinanceSummary | null {
  if (!u.price || u.price <= 0) return null;

  const contractPrice = u.price;
  const estimatedIndexedPrice = Math.round(contractPrice * (1 + profile.indexBufferPct / 100));
  const minLegalEquity = Math.max(100_000, Math.round(contractPrice * 0.15)) + profile.closingExtrasILS;

  const usableEquity = Math.max(0, profile.equity - profile.closingExtrasILS);
  const loanAmount = Math.max(0, estimatedIndexedPrice - usableEquity);
  const monthlyPayment = Math.round(calcMonthlyPayment(loanAmount, profile.annualRatePct, profile.years));
  const ltvPct = estimatedIndexedPrice > 0 ? Math.round((loanAmount / estimatedIndexedPrice) * 100) : 0;

  let fit: BudgetFit;
  if (profile.equity < minLegalEquity || monthlyPayment > profile.maxMonthly * 1.12) {
    fit = 'over';
  } else if (monthlyPayment > profile.maxMonthly || ltvPct > 85) {
    fit = 'tight';
  } else {
    fit = 'fit';
  }

  return {
    contractPrice,
    estimatedIndexedPrice,
    minLegalEquity,
    loanAmount,
    monthlyPayment,
    ltvPct,
    fit,
  };
}
