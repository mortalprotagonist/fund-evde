import React from 'react';
import { Link } from 'react-router-dom';

// Placeholder for tabs that are built in later steps.
export const ComingSoon = ({ title, body, icon }) => {
  const Icon = icon;
  return (
  <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-8 pb-28 text-center">
    <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
      <Icon size={30} />
    </span>
    <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
    <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
    <Link to="/" className="mt-6 rounded-2xl bg-brand px-5 py-3 text-sm font-bold text-white dark:text-app">Back to Home</Link>
  </div>
  );
};
