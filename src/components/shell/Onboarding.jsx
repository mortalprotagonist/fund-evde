import React, { useState } from 'react';
import { cleanAmount, formatInr } from '../../lib/quickAdd';

const Choice = ({ active, title, body, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`w-full rounded-2xl border-2 p-4 text-left transition-colors ${active ? 'border-brand bg-brand-soft' : 'border-line bg-surface'}`}
  >
    <span className="block text-base font-bold text-ink">{title}</span>
    <span className="mt-0.5 block text-sm text-muted">{body}</span>
  </button>
);

// First-launch setup for a brand new account: two or three quick questions. Everything can be changed later in Settings.
export const Onboarding = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const [usage, setUsage] = useState('track');
  const [amount, setAmount] = useState('');
  const [lendBorrow, setLendBorrow] = useState(false);

  const limit = Math.round(parseFloat(amount));
  const limitOk = Number.isFinite(limit) && limit > 0;
  const steps = usage === 'limit' ? 3 : 2;
  const position = usage === 'limit' || step === 0 ? step : step - 1; // the limit step is skipped for "track"

  const next = () => {
    if (step === 0) setStep(usage === 'limit' ? 1 : 2);
    else if (step === 1) setStep(2);
  };
  const back = () => setStep(step === 2 && usage !== 'limit' ? 0 : step - 1);
  const finish = (skipped = false) => onDone({
    usage: skipped ? 'track' : usage,
    limit: !skipped && usage === 'limit' && limitOk ? limit : 0,
    lendBorrow: skipped ? true : lendBorrow,
  });

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-app px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 text-ink" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="mx-auto flex min-h-full max-w-lg flex-col">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-muted">Step {position + 1} of {steps}</span>
          <button type="button" onClick={() => finish(true)} className="min-h-11 px-2 text-sm font-bold text-muted">Skip for now</button>
        </div>

        {step === 0 && (
          <div className="mt-6 flex flex-col gap-3">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">How do you want to use Fund Evde?</h1>
            <p className="text-sm text-muted">You can change this any time in Settings.</p>
            <Choice active={usage === 'track'} onClick={() => setUsage('track')} title="Just track my spending" body="See where your money goes. No limits, no pressure." />
            <Choice active={usage === 'limit'} onClick={() => setUsage('limit')} title="Keep me within a limit" body="Set a monthly amount and see what is left to spend each day." />
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 flex flex-col gap-3">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">What is your monthly limit?</h1>
            <p className="text-sm text-muted">A rough number is fine. Students: use your monthly pocket money.</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-muted">&#8377;</span>
              <input
                autoFocus
                inputMode="decimal"
                aria-label="Monthly limit"
                value={amount}
                onChange={(e) => setAmount(cleanAmount(e.target.value))}
                maxLength={9}
                placeholder="0"
                className="w-full bg-transparent text-5xl font-extrabold tracking-tight outline-none placeholder:text-line"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 flex flex-col gap-3">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">Do you lend or borrow money?</h1>
            <p className="text-sm text-muted">Keep track of who owes you and who you owe. It adds a People tab.</p>
            <Choice active={lendBorrow} onClick={() => setLendBorrow(true)} title="Yes, add the People tab" body="Track friends and family balances." />
            <Choice active={!lendBorrow} onClick={() => setLendBorrow(false)} title="No, keep it simple" body="You can turn it on later in Settings." />
          </div>
        )}

        <div className="mt-auto flex gap-2 pt-8">
          {step > 0 && <button type="button" onClick={back} className="h-14 rounded-2xl border border-line px-5 text-base font-bold text-ink">Back</button>}
          {step < 2 ? (
            <button
              type="button"
              onClick={next}
              disabled={step === 1 && !limitOk}
              className="h-14 flex-1 rounded-2xl bg-brand text-base font-bold text-white disabled:opacity-40 dark:text-app"
            >
              {step === 1 && limitOk ? `Continue · ${formatInr(limit)}` : 'Continue'}
            </button>
          ) : (
            <button type="button" onClick={() => finish(false)} className="h-14 flex-1 rounded-2xl bg-brand text-base font-bold text-white dark:text-app">Start tracking</button>
          )}
        </div>
      </div>
    </div>
  );
};
