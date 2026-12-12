import { render, screen } from '@testing-library/react-native';

import App from '../App';

test('displays the game title', async () => {
  await render(<App />);
  expect(screen.getByText('Pirate Treasure')).toBeTruthy();
});
