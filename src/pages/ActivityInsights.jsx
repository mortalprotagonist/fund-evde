import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useExpenses, useIncomes } from '../hooks/useExpenses';
import { usePeriodParams } from '../hooks/usePeriodParams';
import { periodWindow } from '../lib/activity';
import { PeriodBar } from '../components/activity/PeriodBar';
import { InsightsDetails } from '../components/activity/InsightsDetails';

// Full-screen charts for the period chosen on Activity. The back arrow returns to Activity with the same period.
export const ActivityInsights = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { expenses, loading: eLoading } = useExpenses();
  const { incomes, loading: iLoading } = useIncomes();
  const { period, setPeriod, qs } = usePeriodParams();
  const win = periodWindow(period.type, period.offset, period.custom);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <header className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(`/activity${qs ? `?${qs}` : ''}`, { replace: true, state: location.state })} aria-label="Back to Activity" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-app"><ChevronLeft size={22} /></button>
        <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Insights</h1>
      </header>
      <PeriodBar
        type={period.type}
        label={win.label}
        onType={(t) => setPeriod({ type: t, offset: 0 })}
        onStep={(d) => setPeriod({ offset: period.offset + d })}
        custom={period.custom}
        onCustom={(c) => setPeriod({ custom: c })}
      />
      <InsightsDetails type={period.type} win={win} expenses={expenses} incomes={incomes} ready={!eLoading && !iLoading} />
    </div>
  );
};
