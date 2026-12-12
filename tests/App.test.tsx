import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../App';
import { getLevel } from '../src/level-generation';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default);

test('Main Menu cancels a pending opening and a new session gets its full delay', async () => {
  jest.useFakeTimers();
  try {
    await render(<App />);
    const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
    await press('Level 2');
    await press('Medium');
    await press('Start Game');
    await act(() => { jest.advanceTimersByTime(300); });
    await press('Main Menu');
    expect(screen.getByText('Pirate Treasure')).toBeTruthy();
    await press('Start Game');
    await act(() => { jest.advanceTimersByTime(200); });
    expect(screen.getByText('Level 2 · Medium')).toBeTruthy();
    expect(screen.getByLabelText('Computer score 0')).toBeTruthy();
    await act(() => { jest.advanceTimersByTime(300); });
    expect(screen.getByLabelText('Computer score 6')).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});

test('displays the game title and all level and difficulty controls', async () => {
  await render(<App />);
  expect(screen.getByText('Pirate Treasure')).toBeTruthy();
  expect(screen.getByText('4 chests')).toBeTruthy();
  expect(screen.getAllByLabelText(/^Level \d+$/)).toHaveLength(200);
  for (const mode of ['Easy', 'Medium', 'Hard']) {
    expect(screen.getByLabelText(mode)).toBeTruthy();
  }
});

test('starts level 200 with fixed endpoint controls and preserves configuration across modes', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByLabelText('Jump to level 200'));
  expect(screen.getByText('100 chests')).toBeTruthy();
  const level = getLevel(200);
  for (const mode of ['Hard', 'Medium', 'Easy']) {
    await fireEvent.press(screen.getByLabelText(mode));
    await fireEvent.press(screen.getByText('Start Game'));
    expect(screen.getByText(`Level 200 · ${mode}`)).toBeTruthy();
    expect(screen.getByText('Your turn')).toBeTruthy();
    expect(screen.getByLabelText('Player score 0')).toBeTruthy();
    expect(screen.getByLabelText('Computer score 0')).toBeTruthy();
    expect(screen.getAllByLabelText(/^Chest /).map(item => item.props.accessibilityLabel))
      .toEqual(level.chests.map((value, i) => `Chest ${i + 1}, ${value} gold`));
    for (const label of ['Take Left · 17', 'Take Right · 186']) {
      expect(screen.getByLabelText(label)).toBeEnabled();
    }
    await fireEvent.press(screen.getByText('Main Menu'));
  }
  await fireEvent.press(screen.getByLabelText('Level 1'));
  await fireEvent.press(screen.getByText('Start Game'));
  expect(screen.getByText('Level 1 · Easy')).toBeTruthy();
  expect(screen.getByText('Remaining chests: 4')).toBeTruthy();
});
