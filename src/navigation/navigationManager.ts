import { GameMode, PieceColor, TimeControl } from '../types/chess';

export type NavSection = 'home' | 'new-game' | 'puzzles' | 'learn' | 'stats' | 'multiplayer';

export interface AppNavState {
  section: NavSection;
  // Learn / Puzzles
  learnSubTab?: 'basics' | 'chapters' | 'traps';
  openChapterIdx?: number | null;
  selectedPuzzleIdx?: number;
  openTrapId?: string | null;
  trapSimMode?: 'walkthrough' | 'practice';
  // Stats
  selectedAnalysisMatchId?: string | null;
  // New Game
  newGameMode?: 'bots' | 'online' | 'lan' | 'hotspot' | 'friend';
  showBotRoster?: boolean;
  // Match
  inMatch?: boolean;
  // Overlays / Modals
  modal?:
    | 'profile'
    | 'install-guide'
    | 'match-options'
    | 'offline-direct'
    | 'leave-match-confirm'
    | null;
  drawer?: 'match-chat' | null;
  // Root buffer indicator for double-back
  isRootBuffer?: boolean;
  timestamp?: number;
}

export type NavListener = (state: AppNavState) => void;

class NavigationManager {
  private currentState: AppNavState = { section: 'home' };
  private listeners = new Set<NavListener>();
  private initialized = false;
  private lastExitPressTime = 0;
  private onShowExitToast?: () => void;
  private isMatchOngoingChecker?: () => boolean;
  private onInterceptMatchExit?: () => void;
  private allowMatchExitOnce = false;

  public init(
    initialState: AppNavState,
    options?: {
      onShowExitToast?: () => void;
      isMatchOngoing?: () => boolean;
      onInterceptMatchExit?: () => void;
    }
  ) {
    if (this.initialized) return;
    this.initialized = true;

    this.currentState = { ...initialState };
    if (options?.onShowExitToast) this.onShowExitToast = options.onShowExitToast;
    if (options?.isMatchOngoing) this.isMatchOngoingChecker = options.isMatchOngoing;
    if (options?.onInterceptMatchExit) this.onInterceptMatchExit = options.onInterceptMatchExit;

    // Check if we need to set up history buffer
    const existing = window.history.state as AppNavState | null;

    if (!existing || existing.isRootBuffer) {
      // Replace bottom entry with root buffer
      window.history.replaceState(
        { isRootBuffer: true, section: 'home', timestamp: Date.now() },
        '',
        window.location.href
      );
      // Push initial active state
      window.history.pushState(
        { ...this.currentState, isRootBuffer: false, timestamp: Date.now() },
        '',
        window.location.href
      );
    } else {
      this.currentState = { ...existing };
    }

    window.addEventListener('popstate', this.handlePopState);
  }

  public setMatchOngoingChecker(checker: () => boolean) {
    this.isMatchOngoingChecker = checker;
  }

  public setInterceptMatchExit(handler: () => void) {
    this.onInterceptMatchExit = handler;
  }

  public setShowExitToast(handler: () => void) {
    this.onShowExitToast = handler;
  }

  public confirmExitMatch() {
    this.allowMatchExitOnce = true;
    window.history.back();
  }

  public subscribe(listener: NavListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AppNavState {
    return this.currentState;
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.currentState);
    }
  }

  public pushState(partial: Partial<AppNavState>) {
    // Scroll to top immediately on forward navigation
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const nextState: AppNavState = {
      ...this.currentState,
      ...partial,
      isRootBuffer: false,
      timestamp: Date.now(),
    };

    this.currentState = nextState;
    try {
      window.history.pushState(nextState, '', window.location.href);
    } catch {
      // ignore
    }
    this.notify();
  }

  public replaceState(partial: Partial<AppNavState>) {
    const nextState: AppNavState = {
      ...this.currentState,
      ...partial,
      isRootBuffer: false,
      timestamp: Date.now(),
    };

    this.currentState = nextState;
    try {
      window.history.replaceState(nextState, '', window.location.href);
    } catch {
      // ignore
    }
    this.notify();
  }

  public back() {
    window.history.back();
  }

  private handlePopState = (event: PopStateEvent) => {
    // Automatically reset scroll on back
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const popped = event.state as AppNavState | null;

    // Check Safeguard 1: Ongoing Match Protection
    if (this.currentState.inMatch && (!popped || !popped.inMatch)) {
      if (!this.allowMatchExitOnce && this.isMatchOngoingChecker?.()) {
        // Intercept: match is ongoing! Re-push match state to stay in match
        const restoreMatchState: AppNavState = {
          ...this.currentState,
          timestamp: Date.now(),
        };
        try {
          window.history.pushState(restoreMatchState, '', window.location.href);
        } catch {}
        // Open confirmation popup
        this.onInterceptMatchExit?.();
        return;
      }
      this.allowMatchExitOnce = false;
    }

    // Check Safeguard 2: Double-Back to Exit on Home
    if (!popped || popped.isRootBuffer) {
      const now = Date.now();
      if (now - this.lastExitPressTime < 2000) {
        // Double-back confirmed within 2 seconds: allow browser exit
        window.history.back();
        return;
      }

      // First back on home: show toast and buffer history
      this.lastExitPressTime = now;
      this.onShowExitToast?.();

      const homeState: AppNavState = {
        section: 'home',
        isRootBuffer: false,
        timestamp: Date.now(),
      };
      this.currentState = homeState;
      try {
        window.history.pushState(homeState, '', window.location.href);
      } catch {}
      this.notify();
      return;
    }

    // Normal backwards step: update current state to popped state
    this.currentState = popped;
    this.notify();
  };

  public destroy() {
    window.removeEventListener('popstate', this.handlePopState);
    this.listeners.clear();
    this.initialized = false;
  }
}

export const navManager = new NavigationManager();
