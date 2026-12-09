// Tiny event-based toast system so hooks and components can show messages
// without prop drilling. <Toaster /> (mounted once in App) renders them.
const listeners = new Set();
let nextId = 1;

const emit = (message, kind, duration) => {
  const t = { id: nextId++, message, kind, duration };
  listeners.forEach(fn => fn(t));
  return t.id;
};

export const toast = {
  info: (message, duration = 3500) => emit(message, 'info', duration),
  success: (message, duration = 3000) => emit(message, 'success', duration),
  error: (message, duration = 5000) => emit(message, 'error', duration),
};

export const subscribeToasts = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
