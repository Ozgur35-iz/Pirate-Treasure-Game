import { useLayoutEffect, useReducer, useState } from 'react';

import type { Side } from '../algorithms';
import type { Explanation, GameSession } from '../game';

export function useGameSession(session: GameSession) {
  // The session owns the snapshot. Only request a render after an accepted operation.
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  const state = session.getState();
  const [viewed, setViewed] = useState<Explanation | null>(null);
  // A new session or restart cannot inherit an open explanation.
  const explanation = viewed === state.explanation ? viewed : null;

  useLayoutEffect(() => {
    if (explanation || state.turn !== 'Computer') return;

    // A restart creates a new snapshot even if the same participant opens.
    let active = true;
    const timer = setTimeout(() => {
      if (active && session.getState() === state) {
        session.computerMove();
        refresh();
      }
    }, 500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [session, state, explanation]);

  function take(side: Side) {
    if (state.turn === 'Player' && session.getState() === state) {
      session.playerMove(side);
      refresh();
    }
  }

  function restart() {
    session.restart();
    refresh();
  }

  function openExplanation() {
    if (session.getState() === state) setViewed(state.explanation);
  }

  return { state, take, restart, explanation, openExplanation, closeExplanation: () => setViewed(null) };
}
