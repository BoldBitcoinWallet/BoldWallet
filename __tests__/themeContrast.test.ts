import {darkTheme, lightTheme} from '../theme/themes';
import {createStyles} from '../components/Styles';

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const channel = (i: number) => {
    const s = parseInt(full.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

function ratio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('calm theme contrast', () => {
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('%s text pairs meet WCAG AA on background and cards', (_name, theme) => {
    const c = theme.colors;
    for (const bg of [c.background, c.cardBackground]) {
      expect(ratio(c.text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.textSecondary, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.accent, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.danger, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.sent, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.received, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c.success, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps white text readable on the light accent', () => {
    expect(ratio('#ffffff', lightTheme.colors.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('%s Send/Receive button ink meets AA on its fill', (_name, theme) => {
    const styles = createStyles(theme as any);
    expect(
      ratio(
        String(styles.sendButtonText.color),
        String(styles.sendButton.backgroundColor),
      ),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      ratio(
        String(styles.receiveButtonText.color),
        String(styles.receiveButton.backgroundColor),
      ),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      ratio(
        String(styles.sendButtonIcon.tintColor),
        String(styles.sendButton.backgroundColor),
      ),
    ).toBeGreaterThanOrEqual(3);
    expect(
      ratio(
        String(styles.receiveButtonIcon.tintColor),
        String(styles.receiveButton.backgroundColor),
      ),
    ).toBeGreaterThanOrEqual(3);
  });
});
