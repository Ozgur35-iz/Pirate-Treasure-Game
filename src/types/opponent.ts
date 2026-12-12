export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Side = 'Left' | 'Right';

export interface Decision {
  readonly side: Side;
  readonly selectedValue: number;
}

export interface HardDecision extends Decision {
  readonly left: number;
  readonly right: number;
  readonly leftValue: number;
  readonly rightValue: number;
  readonly leftDifference: number;
  readonly rightDifference: number;
}

export interface Opponent {
  decide(left: number, right: number): Decision;
}

export interface HardOpponent extends Opponent {
  decide(left: number, right: number): HardDecision;
  difference(left: number, right: number): number;
}
