import type { Explanation, GameState, Participant, Result } from '../types/game';
import type { Level } from '../types/level';
import type { Difficulty, Side } from '../types/opponent';

export function initialState(level: Level, difficulty: Difficulty): GameState {
  const right = level.chests.length - 1;
  return Object.freeze({
    ...level, difficulty, left: 0, right, remaining: level.chests,
    leftValue: level.chests[0], rightValue: level.chests[right],
    playerScore: 0, computerScore: 0, turn: level.startingPlayer,
    status: 'Active', result: null, history: Object.freeze([]), explanation: null,
  });
}

function outcome(player: number, computer: number): Result {
  if (player === computer) return 'Draw';
  return player > computer ? 'Player' : 'Computer';
}

export function takeChest(
  state: GameState & { status: 'Active' },
  side: Side,
  explanation: Explanation | null,
): GameState {
  const participant = state.turn;
  const index = side === 'Left' ? state.left : state.right;
  const value = state.chests[index];
  const left = state.left + Number(side === 'Left');
  const right = state.right - Number(side === 'Right');
  const playerScore = state.playerScore + (participant === 'Player' ? value : 0);
  const computerScore = state.computerScore + (participant === 'Computer' ? value : 0);
  const move = Object.freeze({
    moveNumber: state.history.length + 1, participant, side, index, value, playerScore, computerScore,
  });
  const updated = {
    ...state, left, right, playerScore, computerScore, explanation,
    history: Object.freeze([...state.history, move]),
    remaining: Object.freeze(state.chests.slice(left, right + 1)),
  };
  if (left > right) {
    return Object.freeze({
      ...updated, status: 'Completed', turn: null, result: outcome(playerScore, computerScore),
      leftValue: null, rightValue: null,
    });
  }
  const turn: Participant = participant === 'Player' ? 'Computer' : 'Player';
  return Object.freeze({
    ...updated, status: 'Active', turn, result: null,
    leftValue: state.chests[left], rightValue: state.chests[right],
  });
}
