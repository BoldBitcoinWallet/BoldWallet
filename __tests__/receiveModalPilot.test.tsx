jest.mock('../components/GlassModalOverlay', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement(React.Fragment, null, props.children),
  };
});
jest.mock('../components/AppModal', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      props.visible
        ? React.createElement(React.Fragment, null, props.children)
        : null,
  };
});
jest.mock('../components/AppPressable', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement('MockPressable', props, props.children),
  };
});
jest.mock('../components/StaticQRCode', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement('MockQR', {
        value: props.value,
        size: props.size,
        copyContent: props.copyContent,
      }),
  };
});
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const inset = {top: 0, right: 0, bottom: 0, left: 0};
  return {
    SafeAreaProvider: ({children}: any) => children,
    SafeAreaView: ({children, ...props}: any) =>
      React.createElement('SafeAreaView', props, children),
    useSafeAreaInsets: () => inset,
  };
});
jest.mock('../components/AppText', () => {
  const React = require('react');
  const {Text} = require('react-native');
  return {
    __esModule: true,
    default: (props: any) => React.createElement(Text, props, props.children),
  };
});
let mockDarkMode = false;
jest.mock('../theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: mockDarkMode ? '#121212' : '#ffffff',
        text: mockDarkMode ? '#ffffff' : '#111111',
        textSecondary: mockDarkMode ? '#b0b0b0' : '#666666',
        textOnPrimary: '#ffffff',
        primary: '#1A2B3C',
        secondary: '#344960',
        cardBackground: mockDarkMode ? '#1e1e1e' : '#f8f9fa',
        border: mockDarkMode ? '#333333' : '#94a3b8',
        disabled: mockDarkMode ? '#424242' : '#cbd5e1',
        shadowColor: '#000000',
        blackOverlay05: 'rgba(0,0,0,0.05)',
        blackOverlay10: 'rgba(0,0,0,0.10)',
        whiteOverlay10: 'rgba(255,255,255,0.10)',
        whiteOverlay20: 'rgba(255,255,255,0.20)',
      },
      fontSizes: {xs: 10, sm: 12, base: 14, md: 15, lg: 16, '2xl': 20},
      fontFamilies: {
        bold: 'Inter-SemiBold',
        medium: 'Inter-Medium',
        monospaceMedium: 'JetBrainsMono-Medium',
      },
    },
  }),
}));
jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
}));
jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {open: jest.fn()},
}));
jest.mock('react-native-fs', () => ({
  TemporaryDirectoryPath: '/tmp',
  writeFile: jest.fn(),
}));
jest.mock('../services/rnfsSafe', () => ({safeUnlink: jest.fn()}));
jest.mock('../services/repositories/WalletRepository', () => ({
  __esModule: true,
  default: {pinAddress: jest.fn()},
}));
jest.mock('../services/appPrompt', () => ({showAppNotice: jest.fn()}));
jest.mock('../utils', () => ({dbg: jest.fn()}));

import React from 'react';
import {Linking} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import Clipboard from '@react-native-clipboard/clipboard';
import walletRepository from '../services/repositories/WalletRepository';
import {showAppNotice} from '../services/appPrompt';
import ReceiveModal from '../screens/ReceiveModal';

const FIXTURE_ADDRESS = 'bc1qpilotfixturexxxxxxxxxxxxxxxxxxxxxxxx';

function renderReceive(
  extra: Partial<React.ComponentProps<typeof ReceiveModal>> = {},
) {
  let renderer: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(
      <ReceiveModal
        visible
        address={FIXTURE_ADDRESS}
        addressType="segwit-native"
        baseApi="https://mempool.example/api"
        network="mainnet"
        onClose={jest.fn()}
        receivePathInfo={{
          path: "m/84'/0'/0'/0/0",
          index: 0,
          address: FIXTURE_ADDRESS,
        }}
        {...extra}
      />,
    );
  });
  return renderer!;
}

function flattenText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(flattenText).join('');
  }
  return '';
}

function textContent(renderer: TestRenderer.ReactTestRenderer) {
  return renderer.root
    .findAll(node => node.props?.children != null)
    .map(node => flattenText(node.props.children))
    .filter(Boolean);
}

describe('ReceiveModal pilot presentation', () => {
  beforeEach(() => {
    mockDarkMode = false;
    jest.useFakeTimers();
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as any);
  });

  afterEach(() => {
    mockDarkMode = false;
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('shows the complete fixture address and QR value without rewriting it', () => {
    const renderer = renderReceive();
    const texts = textContent(renderer);
    expect(texts).toContain(FIXTURE_ADDRESS);
    expect(texts.join('')).toContain(FIXTURE_ADDRESS);
    const qr = renderer.root.findByType('MockQR' as any);
    expect(qr.props.value).toBe(FIXTURE_ADDRESS);
    expect(qr.props.copyContent).toBe(FIXTURE_ADDRESS);
    expect(texts.some(t => t.includes('Mainnet • Native SegWit'))).toBe(true);
    expect(texts.some(t => t.includes('Receive #0'))).toBe(true);
  });

  it('keeps Copy, Share, and explorer as distinct actions', () => {
    const renderer = renderReceive();
    const labels = renderer.root
      .findAllByType('MockPressable' as any)
      .map(node => node.props.accessibilityLabel)
      .filter(Boolean);
    expect(labels).toEqual(
      expect.arrayContaining([
        'Close receive',
        'Copy address',
        'Share address',
        'View address in explorer',
      ]),
    );
  });

  it('pins the same address on Copy and opens the explorer URL from the explorer action', () => {
    const renderer = renderReceive();
    const copy = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Copy address');
    act(() => {
      copy!.props.onPress();
    });
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(Clipboard.setString).toHaveBeenCalledWith(FIXTURE_ADDRESS);
    expect(walletRepository.pinAddress).toHaveBeenCalledWith(
      'mainnet',
      'segwit-native',
      FIXTURE_ADDRESS,
    );

    const explorerBtn = renderer.root
      .findAllByType('MockPressable' as any)
      .find(
        node => node.props.accessibilityLabel === 'View address in explorer',
      );
    act(() => {
      explorerBtn!.props.onPress();
    });
    expect(Linking.openURL).toHaveBeenCalledWith(
      `https://mempool.example/address/${FIXTURE_ADDRESS}`,
    );
  });

  it('exposes a single explorer affordance and selectable wrapping address text', () => {
    const renderer = renderReceive();
    const pressables = renderer.root.findAllByType('MockPressable' as any);
    const explorerTriggers = pressables.filter(node =>
      ['View address in explorer', `Receive address ${FIXTURE_ADDRESS}`].includes(
        node.props.accessibilityLabel,
      ),
    );
    expect(explorerTriggers).toHaveLength(1);
    expect(explorerTriggers[0].props.accessibilityLabel).toBe(
      'View address in explorer',
    );
    const addressText = renderer.root
      .findAll(node => node.props?.children === FIXTURE_ADDRESS)
      .find(node => node.props.selectable === true);
    expect(addressText).toBeTruthy();
    expect(addressText!.props.numberOfLines).toBeUndefined();
  });

  it('shows a notice when the explorer cannot be opened', async () => {
    jest
      .spyOn(Linking, 'openURL')
      .mockRejectedValue(new Error('no handler'));
    const renderer = renderReceive();
    const explorerBtn = renderer.root
      .findAllByType('MockPressable' as any)
      .find(
        node => node.props.accessibilityLabel === 'View address in explorer',
      );
    await act(async () => {
      explorerBtn!.props.onPress();
    });
    expect(showAppNotice).toHaveBeenCalledWith(
      'Error',
      expect.stringContaining('explorer'),
    );
  });

  it('preserves the exact QR payload in the dark theme', () => {
    mockDarkMode = true;
    const renderer = renderReceive();
    const texts = textContent(renderer);
    expect(texts).toContain(FIXTURE_ADDRESS);
    expect(renderer.root.findByType('MockQR' as any).props.value).toBe(
      FIXTURE_ADDRESS,
    );
    expect(texts.some(t => t.includes('Mainnet • Native SegWit'))).toBe(true);
  });

  it('labels a change path without changing the QR payload', () => {
    const changeAddress = 'bc1qpilotchangefixturexxxxxxxxxxxxxxxxxxxx';
    const renderer = renderReceive({
      address: changeAddress,
      pathChain: 'change',
      receivePathInfo: {
        path: "m/84'/0'/0'/1/3",
        index: 3,
        address: changeAddress,
      },
    });
    const texts = textContent(renderer);
    expect(texts.some(t => t.includes('Change #3'))).toBe(true);
    expect(texts).toContain(changeAddress);
    expect(renderer.root.findByType('MockQR' as any).props.value).toBe(
      changeAddress,
    );
  });

  it('keeps the close control at least 48 and dismisses through onClose', () => {
    const onClose = jest.fn();
    const renderer = renderReceive({onClose});
    const close = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Close receive');
    expect(close).toBeTruthy();
    const style = Array.isArray(close!.props.style)
      ? Object.assign({}, ...close!.props.style)
      : close!.props.style;
    expect(style.width).toBeGreaterThanOrEqual(48);
    expect(style.height).toBeGreaterThanOrEqual(48);
    expect(style.minWidth).toBeGreaterThanOrEqual(48);
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
    expect(style.flexShrink).toBe(0);
    act(() => {
      close!.props.onPress();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
