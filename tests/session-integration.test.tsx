import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { StrictMode } from 'react';

import { createCustomGame, createGame, type GameSession, type GameState } from '../src/game';
import { getAllLevels } from '../src/level-generation';
import { GameScreen } from '../src/screens/GameScreen';
import { minimax } from './minimax-oracle';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const show = (session: GameSession) => render(
  <StrictMode><GameScreen session={session} onMenu={jest.fn()} /></StrictMode>
);
const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const tick = (ms = 500) => act(() => { jest.advanceTimersByTime(ms); });
const why = 'Why This Chest?';

test('all 200 originals survive restart, difficulty changes and replay', () => {
  for (const level of getAllLevels()) {
    const session = createGame(level.levelNumber, 'Easy', () => 0);
    for (const mode of ['Easy', 'Medium', 'Hard'] as const) {
      const start = session.changeDifficulty(mode);
      expect(start).toMatchObject({ ...level, difficulty: mode, turn: level.startingPlayer });
      if (start.turn === 'Player') session.playerMove('Left');
      else session.computerMove();
      expect(session.restart()).toEqual(start);
    }
  }
});

test.each([
  ['Take Left · 1', 'Take Left · 1', 'Take Left · 1'],
  ['Take Left · 1', 'Take Right · 8', 'Take Left · 1'],
  ['Chest 1, 1 gold', 'Take Right · 8', 'Chest 4, 8 gold'],
])('a burst of %s, %s and %s accepts one move', async (...labels) => {
  const session = createGame(1, 'Medium');
  await show(session);
  const targets = labels.map(label => screen.getByLabelText(label));
  await act(async () => {
    for (const target of targets) await fireEvent.press(target);
  });
  expect(session.getState()).toMatchObject({ playerScore: 1, computerScore: 0, remaining: [3, 6, 8] });
  await tick(2000);
  expect(session.getState()).toMatchObject({ playerScore: 1, computerScore: 8, remaining: [3, 6] });
  expect(session.getState().history).toHaveLength(2);
});

test('repeated last-millisecond restarts and unmount cancel old Strict Mode openings', async () => {
  const session = createGame(2, 'Hard');
  const initial = session.getState();
  await show(session);
  for (let i = 0; i < 3; i++) {
    await tick(499);
    expect(session.getState()).toEqual(initial);
    await press('Restart');
  }
  await tick(499);
  expect(session.getState()).toEqual(initial);
  await tick(1);
  expect(session.getState().history).toHaveLength(1);
  await press('Restart');
  await tick(499);
  await screen.unmount();
  await tick(1000);
  expect(session.getState()).toEqual(initial);
});

async function inspectDecision(session: GameSession, before: GameState) {
  const saved = session.getState();
  const record = saved.history[before.history.length];
  const expected = minimax(before.remaining);
  expect(record.participant).toBe('Computer');
  expect(record.index).toBe(record.side === 'Left' ? before.left : before.right);
  expect(saved.explanation).toEqual({
    remaining: before.remaining, left: before.left, right: before.right,
    leftValue: before.leftValue, rightValue: before.rightValue, side: record.side,
    selectedValue: record.value, moveNumber: record.moveNumber,
    leftDifference: expected.left, rightDifference: expected.right,
  });
  await press(why);
  expect(screen.getByText(`Dynamic Programming · Computer move ${record.moveNumber}`)).toBeTruthy();
  expect(screen.getByText(`Chosen: ${record.side} · ${record.value} gold`)).toBeTruthy();
  expect(screen.getByText(/Earlier scores are excluded, so the final game margin may differ/)).toBeTruthy();
  const labels = screen.getAllByLabelText(/^Chest /).map(node => node.props.accessibilityLabel);
  expect(labels).toEqual(before.remaining.map((gold, offset) => {
    const index = before.left + offset;
    return `Chest ${index + 1}, ${gold} gold${index === record.index ? ', chosen' : ''}`;
  }));
  for (const [name, value, difference] of [
    ['Left', before.leftValue, expected.left], ['Right', before.rightValue, expected.right],
  ] as const) {
    const card = screen.getByText(`${name} · ${value} gold`).parent!;
    expect(within(card).getByText(difference > 0 ? `+${difference}` : String(difference))).toBeTruthy();
  }
  await tick(1500);
  expect(session.getState()).toBe(saved);
  await press('Close');
  expect(session.getState()).toBe(saved);
}

test.each(['Left', 'Right'] as const)('professor replay checks recorded decisions after Player takes %s', async side => {
  const game = createCustomGame({ levelNumber: 1, chests: [4, 8, 1, 3], startingPlayer: 'Computer' }, 'Hard');
  const opening = game.getState();
  await show(game);
  await tick();
  await inspectDecision(game, opening);
  await press(side === 'Left' ? 'Take Left · 4' : 'Take Right · 1');
  const waiting = game.getState();
  for (let i = 0; i < 3; i++) {
    await tick(499);
    await inspectDecision(game, opening);
    expect(game.getState()).toBe(waiting);
  }
  await tick();
  await inspectDecision(game, waiting);
  const last = screen.getByLabelText(/^Take Left/);
  await fireEvent.press(last);
  await fireEvent.press(last);
  await tick(1000);
  expect(game.getState()).toMatchObject({ remaining: [], playerScore: 5, computerScore: 11, result: 'Computer' });
  expect(game.getState().history).toHaveLength(4);
  expect(screen.queryByLabelText(/^Take /)).toBeNull();
  await inspectDecision(game, waiting);
});

test('level 99 plays all 100 moves with fixed controls and a complete opening explanation', async () => {
  const session = createGame(99, 'Hard');
  await show(session);
  for (let k = 0; k < 100; k++) {
    const state = session.getState();
    const left = screen.getByLabelText(`Take Left · ${state.leftValue}`);
    const right = screen.getByLabelText(`Take Right · ${state.rightValue}`);
    for (const action of [left, right]) {
      expect(action.props.accessibilityRole).toBe('button');
      expect(action.props.accessibilityState.disabled).toBe(state.turn === 'Computer');
      for (let parent = action.parent; parent; parent = parent.parent) {
        expect(String(parent.type)).not.toMatch(/ScrollView/);
      }
    }
    if (state.turn === 'Computer') await tick();
    else await fireEvent.press(k % 4 === 1 ? left : right);
    expect(session.getState().history).toHaveLength(k + 1);
    if (k === 0) {
      await press(why);
      const rail = screen.getByTestId('pre-move-chests');
      expect(rail.props.horizontal).toBe(true);
      expect(within(rail).getAllByLabelText(/^Chest /)).toHaveLength(100);
      await press('Close');
    }
  }
  const end = session.getState();
  expect(end.status).toBe('Completed');
  expect(end.remaining).toHaveLength(0);
  expect(screen.queryByLabelText(/^Chest |^Take /)).toBeNull();
  expect(end).toMatchObject({ playerScore: 3871, computerScore: 6211, result: 'Computer' });
  expect(screen.getByText('Computer Wins!')).toBeTruthy();
  expect(screen.getByLabelText(`Player score ${end.playerScore}`)).toBeTruthy();
  expect(screen.getByLabelText(`Computer score ${end.computerScore}`)).toBeTruthy();
  expect(end.playerScore + end.computerScore).toBe(end.chests.reduce((sum, value) => sum + value, 0));
}, 30000);
