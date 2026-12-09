// Light / dark theme. Until the person picks one, the phone's own setting is followed.
// index.html runs the same logic before the page paints, so there is no white flash.
const KEY = 'theme';
const BAR = { light: '#f5f6fb', dark: '#0b0d14' };

const systemTheme = () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export const getTheme = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* private mode: ignore */ }
  return systemTheme();
};

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  const bar = document.querySelector('meta[name="theme-color"]');
  if (bar) bar.setAttribute('content', BAR[theme]);
};

export const setTheme = (theme) => {
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  applyTheme(theme);
};

// Called once at startup. Also follows the phone's setting while the person has not chosen.
export const initTheme = () => {
  applyTheme(getTheme());
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
  mq?.addEventListener?.('change', () => {
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { /* ignore */ }
    if (!saved) applyTheme(systemTheme());
  });
};
