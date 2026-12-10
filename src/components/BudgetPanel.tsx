import type { FinanceProfile } from '../domain/finance';
import { t, type Lang } from '../domain/i18n';
import type { PreferenceWeights } from '../domain/viewAnalysis';
import { TOTAL_LOTTERY_WINNERS } from '../domain/winnerState';

interface BudgetPanelProps {
  lang: Lang;
  lotteryPosition: number;
  availableTargetCount: number;
  takenCount: number;
  finance: FinanceProfile;
  weights: PreferenceWeights;
  onLotteryPositionChange: (pos: number) => void;
  onFinanceChange: (next: FinanceProfile) => void;
  onWeightsChange: (next: PreferenceWeights) => void;
}

export function BudgetPanel({
  lang,
  lotteryPosition,
  availableTargetCount,
  takenCount,
  finance,
  weights,
  onLotteryPositionChange,
  onFinanceChange,
  onWeightsChange,
}: BudgetPanelProps) {
  const remainingAhead = Math.max(0, lotteryPosition - 1 - takenCount);
  const expectedLeftAtTurn = Math.max(0, availableTargetCount - remainingAhead);

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-2.5 text-xs">
      {/* Queue Position Card */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-amber-300">
            {t(lang, 'queueLabel')} <span className="text-slate-400 font-normal">({t(lang, 'outOf')})</span>
          </div>
          <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
            {lang === 'he'
              ? `${availableTargetCount} פנויות · ~${expectedLeftAtTurn} צפויות להישאר בתורכם`
              : `${availableTargetCount} free · ~${expectedLeftAtTurn} est. left at #${lotteryPosition}`}
          </div>
        </div>
        <input
          aria-label="Lottery position"
          type="number"
          min={1}
          max={TOTAL_LOTTERY_WINNERS}
          value={lotteryPosition}
          onChange={(e) =>
            onLotteryPositionChange(
              Math.max(1, Math.min(TOTAL_LOTTERY_WINNERS, parseInt(e.target.value, 10) || 1)),
            )
          }
          className="w-16 bg-slate-800 border border-amber-400/40 rounded-lg px-2 py-1 text-center font-bold text-amber-300"
        />
      </div>

      {/* Mortgage & Equity Inputs */}
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="block text-[10px] text-slate-400 mb-0.5">{t(lang, 'equityLabel')}</span>
          <input
            aria-label={t(lang, 'equityLabel')}
            type="number"
            step={25000}
            min={100000}
            value={finance.equity}
            onChange={(e) =>
              onFinanceChange({ ...finance, equity: Math.max(0, parseInt(e.target.value, 10) || 0) })
            }
            className="sel w-full"
          />
        </label>
        <label className="block">
          <span className="block text-[10px] text-slate-400 mb-0.5">{t(lang, 'maxMonthlyLabel')}</span>
          <input
            aria-label={t(lang, 'maxMonthlyLabel')}
            type="number"
            step={500}
            min={2000}
            value={finance.maxMonthly}
            onChange={(e) =>
              onFinanceChange({
                ...finance,
                maxMonthly: Math.max(1000, parseInt(e.target.value, 10) || 1000),
              })
            }
            className="sel w-full"
          />
        </label>
        <label className="block">
          <span className="block text-[10px] text-slate-400 mb-0.5">{t(lang, 'yearsLabel')}</span>
          <select
            aria-label={t(lang, 'yearsLabel')}
            value={finance.years}
            onChange={(e) => onFinanceChange({ ...finance, years: Number(e.target.value) })}
            className="sel w-full"
          >
            <option value={20}>20</option>
            <option value={25}>25</option>
            <option value={30}>30</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-[10px] text-slate-400 mb-0.5">{t(lang, 'rateLabel')}</span>
          <input
            aria-label={t(lang, 'rateLabel')}
            type="number"
            step={0.1}
            min={1}
            max={10}
            value={finance.annualRatePct}
            onChange={(e) =>
              onFinanceChange({ ...finance, annualRatePct: Math.max(0.5, parseFloat(e.target.value) || 4.8) })
            }
            className="sel w-full"
          />
        </label>
      </div>

      {/* Personal Match Priorities */}
      <div className="pt-1 border-t border-white/10">
        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
          {t(lang, 'priorityLabel')}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
          {(
            [
              ['budget', t(lang, 'prefBudget')],
              ['view', t(lang, 'prefView')],
              ['sun', t(lang, 'prefSun')],
              ['size', t(lang, 'prefSize')],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="block">
              <div className="flex justify-between text-[10px] text-slate-300">
                <span>{label}</span>
                <span className="text-amber-300 font-bold">{weights[k]}/5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={weights[k]}
                onChange={(e) => onWeightsChange({ ...weights, [k]: Number(e.target.value) })}
                className="w-full"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
