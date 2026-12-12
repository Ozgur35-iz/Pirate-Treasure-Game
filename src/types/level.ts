export type StartingPlayer = 'Player' | 'Computer';

export interface Level {
  readonly levelNumber: number;
  readonly chests: readonly number[];
  readonly startingPlayer: StartingPlayer;
}
