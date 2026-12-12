import { palette, styles } from '../src/components/styles';

// Relative luminance for opaque sRGB theme colors.
function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5].map(offset => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

test.each([
  ['primary button', styles.primaryText.color, styles.primary.backgroundColor],
  ['disabled button', styles.mutedText.color, styles.muted.backgroundColor],
  ['secondary button', styles.label.color, styles.button.backgroundColor],
  ['instructions', styles.body.color, palette.plate],
  ['chosen endpoint', styles.activeText.color, styles.selected.backgroundColor],
  ['chosen gold', styles.gold.color, styles.selected.backgroundColor],
  ['interior chest', styles.number.color, styles.chest.backgroundColor],
])('%s has at least 4.5 to 1 text contrast', (_, foreground, background) => {
  const a = luminance(foreground);
  const b = luminance(background);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test('control and chest minimum dimensions preserve touch targets', () => {
  for (const style of [styles.button, styles.chest]) {
    expect(style.minWidth).toBeGreaterThanOrEqual(48);
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
  }
});
