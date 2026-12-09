import React, { useEffect, useState } from 'react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { useInstall } from '../lib/install';

const Steps = ({ onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Install Fund Evde" onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 text-left text-gray-900 shadow-2xl dark:bg-zinc-900 dark:text-zinc-100 sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Add Fund Evde to your Home Screen</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500"><X size={20} /></button>
        </div>
        <ol className="mt-4 flex flex-col gap-4 text-sm">
          <li className="flex items-center gap-3"><span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Share size={20} /></span><span>Tap the <b>Share</b> button in Safari (the square with an arrow).</span></li>
          <li className="flex items-center gap-3"><span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><SquarePlus size={20} /></span><span>Scroll down and tap <b>Add to Home Screen</b>.</span></li>
          <li className="flex items-center gap-3"><span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Download size={20} /></span><span>Tap <b>Add</b>. Fund Evde now opens like any other app.</span></li>
        </ol>
        <button type="button" onClick={onClose} className="mt-5 h-12 w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white">Got it</button>
      </div>
    </div>
  );
};

// A button that installs the app. Renders nothing when the app is already installed or the browser cannot install.
export const InstallButton = ({ className = '', children = 'Install the app' }) => {
  const { mode, install } = useInstall();
  const [steps, setSteps] = useState(false);
  if (mode === 'installed' || mode === 'none') return null;
  return (
    <>
      <button type="button" onClick={mode === 'prompt' ? install : () => setSteps(true)} className={className}>
        <Download size={16} aria-hidden="true" />{children}
      </button>
      {steps && <Steps onClose={() => setSteps(false)} />}
    </>
  );
};
