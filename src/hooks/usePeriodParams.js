import { useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { periodToParams, readPeriod } from '../lib/activity';

// Period (and the optional category filter) kept in the page address, shared by Activity and its Insights screen.
// Changes replace the history entry, and the navigation state (where "back" goes) is kept.
export const usePeriodParams = () => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const qs = params.toString();
  const period = useMemo(() => readPeriod(new URLSearchParams(qs)), [qs]);
  const category = params.get('category') || '';

  const write = (next) => {
    const merged = { ...period, category, ...next };
    setParams({ ...periodToParams(merged), ...(merged.category ? { category: merged.category } : {}) }, { replace: true, state: location.state });
  };

  return {
    period,
    category,
    qs,
    setPeriod: (patch) => write(patch),
    setCategory: (name) => write({ category: name }),
  };
};
