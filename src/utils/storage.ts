import { MatchRecord, StatsSummary, UserProfile } from '../types/chess';

const KEYS = {
  PROFILE: 'woodboard_user_profile_v1',
  MATCHES: 'woodboard_match_history_v1',
  COMPLETED_PUZZLES: 'woodboard_completed_puzzles_v1',
  ONBOARDED: 'woodboard_onboarded_v1',
};

function generateLocalId(): string {
  return 'wb_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function getDefaultProfile(): UserProfile {
  return {
    id: generateLocalId(),
    displayName: 'Grandmaster',
    avatarId: 'av-01',
    soundEnabled: true,
    showCoordinates: true,
    chatEnabled: true,
    createdAt: Date.now(),
  };
}

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(KEYS.ONBOARDED) === 'true';
  } catch {
    return false;
  }
}

export function setOnboarded(value: boolean): void {
  try {
    localStorage.setItem(KEYS.ONBOARDED, value ? 'true' : 'false');
  } catch {
    // ignore storage quota issues
  }
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    if (!raw) {
      const def = getDefaultProfile();
      saveUserProfile(def);
      return def;
    }
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      ...getDefaultProfile(),
      ...parsed,
    };
  } catch {
    return getDefaultProfile();
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadMatchHistory(): MatchRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.MATCHES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMatchRecord(record: MatchRecord): MatchRecord[] {
  const history = loadMatchHistory();
  const idx = history.findIndex((m) => m.id === record.id);
  const updated =
    idx >= 0
      ? history.map((m, i) => (i === idx ? record : m))
      : [record, ...history].slice(0, 100);
  try {
    localStorage.setItem(KEYS.MATCHES, JSON.stringify(updated));
  } catch {
    // trim older matches if quota exceeded
    try {
      localStorage.setItem(KEYS.MATCHES, JSON.stringify(updated.slice(0, 30)));
    } catch {
      // ignore
    }
  }
  return updated;
}

export function clearMatchHistory(): void {
  try {
    localStorage.removeItem(KEYS.MATCHES);
  } catch {
    // ignore
  }
}

export function computeStats(matches: MatchRecord[]): StatsSummary {
  const totalMatches = matches.length;
  let wins = 0;
  let losses = 0;
  let draws = 0;

  for (const m of matches) {
    if (m.result === 'win') wins++;
    else if (m.result === 'loss') losses++;
    else draws++;
  }

  // Current streak (matches are sorted newest first)
  let currentStreak = 0;
  for (const m of matches) {
    if (m.result === 'win') currentStreak++;
    else break;
  }

  // Best streak (chronological oldest -> newest)
  let bestStreak = 0;
  let running = 0;
  for (let i = matches.length - 1; i >= 0; i--) {
    if (matches[i].result === 'win') {
      running++;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 0;
    }
  }

  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;

  return {
    totalMatches,
    wins,
    losses,
    draws,
    winRate,
    currentStreak,
    bestStreak,
  };
}

export function loadCompletedPuzzles(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.COMPLETED_PUZZLES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markPuzzleCompleted(puzzleId: string): string[] {
  const current = loadCompletedPuzzles();
  if (current.includes(puzzleId)) return current;
  const updated = [...current, puzzleId];
  try {
    localStorage.setItem(KEYS.COMPLETED_PUZZLES, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}
