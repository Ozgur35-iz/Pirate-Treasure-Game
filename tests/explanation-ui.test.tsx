import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler } from 'react-native';

import { createCustomGame, createGame, type GameSession } from '../src/game';
import { GameScreen } from '../src/screens/GameScreen';

const title = 'Why This Chest?';
const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const advance = (ms = 500) => act(() => { jest.advanceTimersByTime(ms); });
const view = (session: GameSession) => <GameScreen session={session} onMenu={jest.fn()} />;
const fixture = (chests = [4, 8, 1, 3]) =>
  createCustomGame({ levelNumber: 1, chests, startingPlayer: 'Computer' }, 'Hard');

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test.each(['Easy', 'Medium'] as const)('%s never offers an explanation', async mode => {
  await render(view(createGame(2, mode)));
  await advance();
  expect(screen.queryByText(title)).toBeNull();
});

test('professor example shows the saved opening and closes without changing the game', async () => {
  const game = fixture();
  await render(view(game));
  expect(screen.getByLabelText(title)).toBeDisabled();
  await advance();
  const before = game.getState();
  expect(before.remaining).toEqual([4, 8, 1]);
  expect(screen.getByLabelText(title)).toBeEnabled();
  await press(title);
  expect(screen.getByRole('header', { name: title })).toBeTruthy();
  expect(screen.getByText('Dynamic Programming · Computer move 1')).toBeTruthy();
  expect(screen.getAllByLabelText(/^Chest /).map(item => item.props.accessibilityLabel)).toEqual([
    'Chest 1, 4 gold', 'Chest 2, 8 gold', 'Chest 3, 1 gold', 'Chest 4, 3 gold, chosen',
  ]);
  for (const text of ['Left · 4 gold', 'Right · 3 gold', '-2', '+6', 'Chosen: Right · 3 gold']) {
    expect(screen.getByText(text)).toBeTruthy();
  }
  expect(screen.getByText(/Right gives the greater difference/)).toBeTruthy();
  await press('Close');
  expect(game.getState()).toBe(before);
  expect(screen.getByText('Remaining chests: 3')).toBeTruthy();
});

test('pending response pauses on the saved move, resumes once and updates through completion', async () => {
  const game = fixture();
  await render(view(game));
  await advance();
  await press('Take Left · 4');
  const waiting = game.getState();
  await advance(300);
  await press(title);
  await advance(2000);
  expect(game.getState()).toBe(waiting);
  expect(screen.getByText(/Computer move 1/)).toBeTruthy();
  expect(screen.getByLabelText('Chest 4, 3 gold, chosen')).toBeTruthy();
  await press('Close');
  await advance(499);
  expect(game.getState()).toBe(waiting);
  await advance(1);
  expect(game.getState().history).toHaveLength(3);
  await press(title);
  expect(screen.getByText(/Computer move 3/)).toBeTruthy();
  expect(screen.getByLabelText('Chest 2, 8 gold, chosen')).toBeTruthy();
  await press('Close');
  await press('Take Left · 1');
  const end = game.getState();
  expect(screen.getByText('Computer Wins!')).toBeTruthy();
  await press(title);
  expect(screen.getByText(/Computer move 3/)).toBeTruthy();
  await press('Close');
  expect(game.getState()).toBe(end);
  await press('Play Again');
  expect(screen.getByLabelText(title)).toBeDisabled();
});

test('restart and session replacement clear access even when viewing the old decision', async () => {
  await render(view(fixture()));
  await advance();
  await press('Restart');
  expect(screen.getByLabelText(title)).toBeDisabled();
  await advance();
  await press(title);
  await screen.rerender(view(createGame(1, 'Hard')));
  expect(screen.queryByText('Close')).toBeNull();
  expect(screen.getByLabelText(title)).toBeDisabled();
});

test('zero differences tie and select Left', async () => {
  await render(view(fixture([7, 7])));
  await advance();
  await press(title);
  expect(screen.getAllByText('0')).toHaveLength(2);
  expect(screen.getByText(/breaks ties by choosing Left/)).toBeTruthy();
  expect(screen.getByText('Chosen: Left · 7 gold')).toBeTruthy();
});

test('equal negative differences select Left even when Right contains more gold', async () => {
  // Either opening leaves 138 for the Player and 42 in total for the Computer.
  const session = fixture([13, 138, 29]);
  await render(view(session));
  await advance();
  expect(session.getState().history[0]).toMatchObject({ side: 'Left', value: 13 });
  await press(title);
  expect(screen.getAllByText('-96')).toHaveLength(2);
  expect(screen.getByText('Chosen: Left · 13 gold')).toBeTruthy();
  expect(screen.getByText(/breaks ties by choosing Left/)).toBeTruthy();
});

test('a negative optimal difference means a smaller deficit', async () => {
  await render(view(fixture([4, 1, 3, 9, 2])));
  await advance();
  await press(title);
  expect(screen.getByText(/deficit smaller/)).toBeTruthy();
  expect(screen.getByText('-1')).toBeTruthy();
  expect(screen.getByText('-5')).toBeTruthy();
});

test('a final singleton is one physical chest with two equivalent actions', async () => {
  await render(view(fixture([9])));
  await advance();
  await press(title);
  expect(screen.getAllByLabelText(/^Chest /)).toHaveLength(1);
  expect(screen.getAllByText('+9')).toHaveLength(2);
  expect(screen.getByText(/Left and Right refer to the same chest/)).toBeTruthy();
});

test('Android Back closes the explanation and removes its listener', async () => {
  const remove = jest.fn();
  const back = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
  const game = fixture();
  await render(view(game));
  await advance();
  const snapshot = game.getState();
  await press(title);
  const handler = back.mock.calls.find(([name]) => name === 'hardwareBackPress')![1];
  await act(() => { expect(handler({ type: 'hardwareBackPress', timeStamp: 0 })).toBe(true); });
  expect(remove).toHaveBeenCalled();
  expect(screen.getByText('Your turn')).toBeTruthy();
  expect(game.getState()).toBe(snapshot);
});

test('only the 100-chest sequence scrolls horizontally, with both evaluations outside it', async () => {
  const game = fixture(Array.from({ length: 100 }, (_, i) => i + 1));
  await render(view(game));
  await advance();
  await press(title);
  const rail = screen.getByTestId('pre-move-chests');
  expect(rail.props.horizontal).toBe(true);
  expect(screen.getAllByLabelText(/^Chest /)).toHaveLength(100);
  for (const text of ['Left · 1 gold', 'Right · 100 gold', '-50', '+50']) {
    expect(rail).not.toContainElement(screen.getByText(text));
  }
});
