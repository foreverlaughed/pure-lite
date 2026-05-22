export interface SessionData {
  lastNote: string | null;
  workspacePath: string | null;
  sidebarCollapsed?: boolean;
}

export interface WindowState {
  x: number;
  y: number;
  width: number;
  height: number;
}

const SESSION_KEY = 'sujian-session';

export function loadSession(): SessionData {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { lastNote: null, workspacePath: null, sidebarCollapsed: false };
    const data = JSON.parse(raw);
    return {
      lastNote: typeof data.lastNote === 'string' ? data.lastNote : null,
      workspacePath: typeof data.workspacePath === 'string' ? data.workspacePath : null,
      sidebarCollapsed: typeof data.sidebarCollapsed === 'boolean' ? data.sidebarCollapsed : false,
    };
  } catch {
    return { lastNote: null, workspacePath: null };
  }
}

export function saveSession(data: Partial<SessionData>): void {
  try {
    const existing = loadSession();
    const merged = { ...existing, ...data };
    localStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  } catch {
  }
}

export function saveWindowState(state: WindowState): void {
  try {
    const existing = loadSession();
    const merged = { ...existing, ...state };
    localStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  } catch {
  }
}

export function loadWindowState(): WindowState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data.x === 'number' && typeof data.y === 'number' &&
        typeof data.width === 'number' && typeof data.height === 'number') {
      return { x: data.x, y: data.y, width: data.width, height: data.height };
    }
    return null;
  } catch {
    return null;
  }
}
