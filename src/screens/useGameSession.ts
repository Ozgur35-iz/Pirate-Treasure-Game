import { useLayoutEffect, useReducer } from 'react';

import type { Side } from '../algorithms';
import type { GameSession } from '../game';

export function useGameSession(session: GameSession) {
  // The session owns the snapshot. Only request a render after an accepted operation.
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  const state = session.getState();

  useLayoutEffect(() => {
    if (state.turn !== 'Computer') return;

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
  }, [session, state]);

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

  return { state, take, restart };
}
