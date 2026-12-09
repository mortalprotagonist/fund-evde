// Tiny event-based toast system so hooks and components can show messages
// without prop drilling. <Toaster /> (mounted once in App) renders them.
const listeners = new Set();
let nextId = 1;

const emit = (message, kind, duration, action) => {
  const t = { id: nextId++, message, kind, duration, action };
  listeners.forEach(fn => fn(t));
  return t.id;
};

export const toast = {
  // `action` is optional: { label, onClick }, rendered as a button (used for Undo).
  info: (message, duration = 3500, action) => emit(message, 'info', duration, action),
  success: (message, duration = 3000, action) => emit(message, 'success', duration, action),
  error: (message, duration = 5000) => emit(message, 'error', duration),
};

export const subscribeToasts = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
