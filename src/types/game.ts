import type { Level, StartingPlayer } from './level';
import type { Difficulty, HardDecision, Side } from './opponent';

export type Participant = StartingPlayer;
export type Result = Participant | 'Draw';

export interface Move {
  readonly moveNumber: number;
  readonly participant: Participant;
  readonly side: Side;
  readonly index: number;
  readonly value: number;
  readonly playerScore: number;
  readonly computerScore: number;
}

export interface Explanation extends HardDecision {
  readonly moveNumber: number;
  readonly remaining: readonly number[];
}

export type GameState = Level & {
  readonly difficulty: Difficulty;
  readonly left: number;
  readonly right: number;
  readonly remaining: readonly number[];
  readonly playerScore: number;
  readonly computerScore: number;
  readonly history: readonly Move[];
  readonly explanation: Explanation | null;
} & (
  | { readonly status: 'Active'; readonly turn: Participant; readonly result: null;
      readonly leftValue: number; readonly rightValue: number }
  | { readonly status: 'Completed'; readonly turn: null; readonly result: Result;
      readonly leftValue: null; readonly rightValue: null }
);

export interface GameSession {
  getState(): GameState;
  playerMove(side: Side): GameState;
  computerMove(): GameState;
  restart(): GameState;
  changeDifficulty(difficulty: Difficulty): GameState;
  changeLevel(levelNumber: number): GameState;
}
