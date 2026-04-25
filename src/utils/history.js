const STORAGE_KEY = 'conjure_history';
const MAX_ITEMS = 12;

export function saveApp({ prompt, html, meta }) {
  const apps = getApps();
  const entry = {
    id: Date.now(),
    savedAt: new Date().toISOString(),
    prompt,
    html,
    meta,
  };
  const updated = [entry, ...apps].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Storage full — remove oldest and retry
    try {
      const trimmed = [entry, ...apps].slice(0, Math.floor(MAX_ITEMS / 2));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Silently fail if storage is unavailable
    }
  }
}

export function getApps() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function deleteApp(id) {
  const updated = getApps().filter((a) => a.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
}
