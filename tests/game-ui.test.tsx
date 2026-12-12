import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { StrictMode } from 'react';

import { createCustomGame, createGame } from '../src/game';
import { GameScreen } from '../src/screens/GameScreen';
import { useGameSession } from '../src/screens/useGameSession';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const noop = () => {};

test('interior chests stay locked and a rapid second action cannot steal the computer turn', async () => {
  const session = createGame(1, 'Medium');
  await render(<GameScreen session={session} onMenu={noop} />);
  await press('Chest 2, 3 gold');
  expect(session.getState().history).toHaveLength(0);
  await press('Chest 4, 8 gold');
  await press('Take Left · 1');
  expect(screen.getByLabelText('Player score 8')).toBeTruthy();
  expect(screen.getByText('Computer turn')).toBeTruthy();
  expect(screen.getByText('Remaining chests: 3')).toBeTruthy();
  expect(screen.getByLabelText('Take Left · 1')).toBeDisabled();
  expect(screen.getByLabelText('Take Right · 6')).toBeDisabled();
  expect(screen.getByLabelText('Chest 1, 1 gold')).toBeDisabled();
  await advance(499);
  expect(session.getState().history).toHaveLength(1);
  await advance(1);
  expect(screen.getByLabelText('Computer score 6')).toBeTruthy();
  expect(screen.getByText('Your turn')).toBeTruthy();
  expect(session.getState().remaining).toEqual([1, 3]);
  await press('Take Left · 1');
  await advance(500);
  expect(screen.getByText('Draw!')).toBeTruthy();
  expect(screen.queryByText(/^Take /)).toBeNull();
});

test('duplicate callbacks from a single render cannot move twice or act on a later turn', async () => {
  const session = createGame(1, 'Medium');
  const { result } = await renderHook(() => useGameSession(session));
  const take = result.current.take;
  await act(() => {
    take('Left');
    take('Right');
  });
  expect(session.getState().history).toHaveLength(1);
  await advance(500);
  await act(() => take('Right'));
  expect(session.getState().history).toHaveLength(2);
});

test('a Strict Mode opener restarts with a fresh delay and responds once across renders', async () => {
  const session = createGame(2, 'Medium');
  const view = () => <StrictMode><GameScreen session={session} onMenu={noop} /></StrictMode>;
  await render(view());
  await advance(300);
  await press('Restart');
  await advance(200);
  expect(session.getState().history).toHaveLength(0);
  await screen.rerender(view());
  await advance(300);
  expect(screen.getByLabelText('Computer score 6')).toBeTruthy();
  await advance(1000);
  expect(session.getState().history).toHaveLength(1);
});

test('restarting after a Player move cancels the response', async () => {
  const session = createGame(1, 'Hard');
  await render(<GameScreen session={session} onMenu={noop} />);
  await press('Take Right · 8');
  await press('Restart');
  await advance(800);
  expect(session.getState()).toEqual(createGame(1, 'Hard').getState());
});

test('switching sessions and leaving via Main Menu cancel pending moves', async () => {
  const first = createGame(2, 'Hard');
  const second = createGame(2, 'Medium');
  const menu = jest.fn();
  await render(<GameScreen session={first} onMenu={menu} />);
  await advance(250);
  await screen.rerender(<GameScreen session={second} onMenu={menu} />);
  await advance(250);
  expect(first.getState().history).toHaveLength(0);
  await press('Main Menu');
  expect(menu).toHaveBeenCalledTimes(1);
  await screen.unmount();
  await advance(1000);
  expect(second.getState().history).toHaveLength(0);
});

test.each(['Left', 'Right'] as const)('last chest via %s completes once and Play Again resets', async side => {
  const session = createCustomGame({ levelNumber: 8, startingPlayer: 'Player', chests: [7] }, 'Hard');
  await render(<GameScreen session={session} onMenu={noop} />);
  await press(`Take ${side} · 7`);
  expect(screen.getByText('You Win!')).toBeTruthy();
  expect(screen.getByLabelText('Player score 7')).toBeTruthy();
  expect(screen.getByText('Level 8 · Hard')).toBeTruthy();
  expect(screen.queryByLabelText(/^Take/)).toBeNull();
  expect(session.getState().history).toHaveLength(1);
  await press('Play Again');
  expect(screen.getByText('Your turn')).toBeTruthy();
  expect(screen.getByLabelText('Player score 0')).toBeTruthy();
  expect(screen.getByLabelText('Chest 1, 7 gold')).toBeTruthy();
});

test('computer victory retains scores and replay repeats the opening turn', async () => {
  const session = createCustomGame({ levelNumber: 9, startingPlayer: 'Computer', chests: [9] }, 'Medium');
  await render(<GameScreen session={session} onMenu={noop} />);
  await advance(500);
  expect(screen.getByText('Computer Wins!')).toBeTruthy();
  expect(screen.getByLabelText('Computer score 9')).toBeTruthy();
  await press('Play Again');
  expect(screen.getByText('Computer turn')).toBeTruthy();
  await advance(500);
  expect(screen.getByText('Computer Wins!')).toBeTruthy();
});
