import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../App';
import { Coffer, Crest, Deck, Storm } from '../src/components/Maritime';
import { getLevel } from '../src/level-generation';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default);

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const tick = (ms = 500) => act(() => { jest.advanceTimersByTime(ms); });

test('decorative layers are excluded from touch and accessibility trees', async () => {
  for (const art of [<Storm key="storm" />, <Crest key="crest" />, <Deck key="deck" />,
    <Coffer key="gold" active />, <Coffer key="iron" active={false} />]) {
    const { root, unmount } = await render(art);
    expect(root?.props).toMatchObject({
      pointerEvents: 'none', accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
    });
    await unmount();
  }
});

test('themed chests retain text cues, horizontal scrolling and accessible turn controls', async () => {
  await render(<App />);
  expect(String(screen.root?.type)).toMatch(/SafeAreaView/);
  await press('Medium');
  await fireEvent.press(screen.getByRole('button', { name: 'Start Game' }));
  const left = screen.getByRole('button', { name: 'Chest 1, 1 gold' });
  expect(screen.getByText('Left')).toBeTruthy();
  expect(screen.getByText('Right')).toBeTruthy();
  let row = left.parent;
  while (row && !row.props.horizontal) row = row.parent;
  expect(row?.props.horizontal).toBe(true);
  expect(screen.getByLabelText('Chest 2, 3 gold')).toBeDisabled();
  await fireEvent.press(left);
  expect(screen.getByLabelText('Player score 1')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Take Right · 8' })).toBeDisabled();
  await tick();
  expect(screen.getByLabelText('Computer score 8')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Take Right · 6' })).toBeEnabled();
});

function opening(number: number, mode: string) {
  const level = getLevel(number);
  expect(screen.getByText(`Level ${number} · ${mode}`)).toBeTruthy();
  expect(screen.getByText(level.startingPlayer === 'Player' ? 'Your turn' : 'Computer turn')).toBeTruthy();
  expect(screen.getByLabelText('Computer score 0')).toBeTruthy();
  expect(screen.getByLabelText('Player score 0')).toBeTruthy();
  expect(screen.getAllByLabelText(/^Chest /).map(node => node.props.accessibilityLabel))
    .toEqual(level.chests.map((gold, i) => `Chest ${i + 1}, ${gold} gold`));
}

test('finish all three difficulties from Home, replay, and switch games without leaking state', async () => {
  await render(<App />);
  await press('Start Game');
  opening(1, 'Easy');
  await press('Take Right · 8');
  await tick();
  // Taking Right again wins against either legal random response.
  await fireEvent.press(screen.getByLabelText(/^Take Right/));
  await tick();
  expect(screen.getByText('You Win!')).toBeTruthy();
  expect(screen.queryByText('Why This Chest?')).toBeNull();
  await press('Play Again');
  opening(1, 'Easy');
  await press('Main Menu');

  await press('Level 2');
  await press('Medium');
  await press('Start Game');
  opening(2, 'Medium');
  await tick();
  await press('Take Left · 1');
  await tick();
  await press('Take Right · 2');
  expect(screen.getByText('Computer Wins!')).toBeTruthy();
  expect(screen.getByLabelText('Computer score 11')).toBeTruthy();
  expect(screen.getByLabelText('Player score 3')).toBeTruthy();
  await press('Play Again');
  opening(2, 'Medium');
  await tick(499);
  await press('Main Menu');

  await press('Level 1');
  await press('Hard');
  await press('Start Game');
  await tick(1000);
  opening(1, 'Hard');
  await press('Take Right · 8');
  await tick();
  await press('Why This Chest?');
  expect(screen.getByText(/Computer move 2/)).toBeTruthy();
  await press('Close');
  await press('Take Left · 1');
  await tick();
  expect(screen.getByText('Draw!')).toBeTruthy();
  await press('Why This Chest?');
  expect(screen.getByText(/Computer move 4/)).toBeTruthy();
  expect(screen.getByText(/Only one chest/)).toBeTruthy();
  await press('Close');
  await press('Play Again');
  opening(1, 'Hard');
  expect(screen.getByLabelText('Why This Chest?')).toBeDisabled();
}, 20000);

test('every level is selectable and representative boundaries start with the generated configuration', async () => {
  await render(<App />);
  const choices = screen.getAllByLabelText(/^Level \d+$/);
  expect(choices.map(node => node.props.accessibilityLabel))
    .toEqual(Array.from({ length: 200 }, (_, i) => `Level ${i + 1}`));
  for (const choice of choices) expect(choice).toBeEnabled();
  await press('Hard');
  for (const number of [1, 2, 3, 4, 95, 96, 97, 99, 100, 200]) {
    await press(`Level ${number}`);
    expect(screen.getByText(`${getLevel(number).chests.length} chests`)).toBeTruthy();
    await press('Start Game');
    opening(number, 'Hard');
    expect(screen.getByLabelText('Why This Chest?')).toBeDisabled();
    await press('Main Menu');
  }
}, 30000);
