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
jest.mock('../components/QRScanner', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('MockQRScanner'),
  };
});
jest.mock('../components/BrantaVerificationCard', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('MockBrantaCard'),
  };
});
jest.mock('../components/UtxoCoinControlList', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('MockCoinControl'),
  };
});
jest.mock('../components/FeeRateSlider', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('MockFeeSlider'),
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
jest.mock('../theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: '#ffffff',
        text: '#111111',
        textSecondary: '#666666',
        textOnPrimary: '#ffffff',
        primary: '#1A2B3C',
        secondary: '#344960',
        cardBackground: '#f8f9fa',
        border: '#94a3b8',
        bitcoinOrange: '#F7931A',
        accent: '#f1c40f',
        danger: '#e74c3c',
        warningText: '#856404',
        warningBg: '#FFF3CD',
        warningBorder: '#FFC107',
        blackOverlay10: 'rgba(0,0,0,0.10)',
        blackOverlay50: 'rgba(0,0,0,0.50)',
        whiteOverlay20: 'rgba(255,255,255,0.20)',
        white: '#ffffff',
      },
      fontSizes: {xs: 10, sm: 12, base: 14, md: 15, lg: 16, '2xl': 20},
      fontFamilies: {
        bold: 'Inter-SemiBold',
        medium: 'Inter-Medium',
        monospace: 'JetBrainsMono-Regular',
        monospaceBold: 'JetBrainsMono-Bold',
      },
    },
  }),
}));
jest.mock('../context/UserContext', () => ({
  useUser: () => ({
    showSats: false,
    balanceFormattingEnabled: true,
    activeNetwork: 'mainnet',
    activeAddressType: 'segwit-native',
    activeApiProvider: 'https://mempool.example/api',
    showUtxosTab: true,
  }),
}));
jest.mock('../services/repositories/AppConfigRepository', () => ({
  __esModule: true,
  default: {get: jest.fn(() => 'eco')},
  CONFIG_KEYS: {FEE_STRATEGY: 'FEE_STRATEGY'},
}));
jest.mock('../services/WalletService', () => ({
  validateBitcoinAddressEnhanced: jest.fn(() => true),
  waitMS: jest.fn(),
  WalletService: {
    getInstance: () => ({
      getHdAddressesWithPaths: jest.fn(async () => []),
    }),
  },
}));
jest.mock('../services/repositories/UtxoRepository', () => ({
  __esModule: true,
  default: {
    getUtxosForAddresses: jest.fn(() => []),
    getUtxosForNetwork: jest.fn(() => []),
  },
}));
jest.mock('../services/repositories/UtxoTagRepository', () => ({
  __esModule: true,
  default: {getByOutpoints: jest.fn(() => new Map())},
}));
jest.mock('../services/feeUtils', () => ({
  clampFeeRateSatVb: (n: number) => n,
  estimateFee: jest.fn(),
  fetchFeeRates: jest.fn(async () => ({
    eco: 2,
    '1hr': 5,
    '30m': 8,
    top: 12,
    minimumFee: 1,
    fastestFee: 20,
  })),
  pickRate: (rates: any, strategy: string) => rates[strategy] ?? 1,
}));
jest.mock('../services/mempoolApiBase', () => ({
  resolveStoredMempoolApiBase: () => 'https://mempool.example/api',
}));
jest.mock('../services/BrantaService', () => ({
  initializeBranta: jest.fn(),
  isBrantaEnabled: () => false,
  resolveBrantaQr: jest.fn(),
}));
jest.mock('../services/repositories/MerchantLabelRepository', () => ({
  __esModule: true,
  default: {},
}));
jest.mock('../services/incomingUrlRouter', () => ({
  extractBitcoinAddressFromPaymentInput: jest.fn(),
  parseBitcoinUri: jest.fn(),
}));
jest.mock('../services/appPrompt', () => ({
  confirmAppPrompt: jest.fn(),
  showAppNotice: jest.fn(),
}));
jest.mock('@react-native-clipboard/clipboard', () => ({
  getString: jest.fn(async () => ''),
}));
jest.mock('../utils', () => ({
  dbg: jest.fn(),
  decodeSendBitcoinQR: jest.fn(),
  formatBitcoinDisplay: (amount: number) => `${amount} BTC`,
  getCurrencySymbol: (currency: string) => (currency === 'USD' ? '$' : currency),
}));

import React from 'react';
import {TextInput} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import Big from 'big.js';
import SendBitcoinModal from '../screens/SendBitcoinModal';

const FIXTURE_ADDRESS = 'bc1qpilotfixturexxxxxxxxxxxxxxxxxxxxxxxx';

async function renderSend() {
  let renderer: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <SendBitcoinModal
        visible
        onClose={jest.fn()}
        onSend={jest.fn()}
        btcToFiatRate={Big(65000)}
        walletBalance={Big('0.04567891')}
        walletAddress={FIXTURE_ADDRESS}
        selectedCurrency="USD"
      />,
    );
  });
  return renderer!;
}

function texts(renderer: TestRenderer.ReactTestRenderer) {
  return renderer.root
    .findAll(node => typeof node.props?.children === 'string')
    .map(node => node.props.children as string);
}

describe('SendBitcoinModal pilot presentation', () => {
  it('shows a persistent recipient label and selected fiat units', async () => {
    const renderer = await renderSend();
    const content = texts(renderer);
    expect(content).toContain('Recipient');
    expect(content).toContain('Amount in BTC (₿)');
    expect(content).toContain('Amount in USD ($)');
    const addressInput = renderer.root
      .findAllByType(TextInput as any)
      .find(node => node.props.accessibilityLabel === 'Recipient Bitcoin Address');
    expect(addressInput).toBeTruthy();
    expect(addressInput!.props.placeholder).toBe('Recipient Bitcoin Address');
  });

  it('keeps Send disabled until address, amount, and fee are present', async () => {
    const renderer = await renderSend();
    const send = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Send');
    expect(send).toBeTruthy();
    expect(send!.props.disabled).toBe(true);
    const cancel = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Cancel');
    expect(cancel).toBeTruthy();
    expect(cancel!.props.disabled).not.toBe(true);
  });

  it('keeps Max and coin-control reachable from the balance group', async () => {
    const renderer = await renderSend();
    const labels = renderer.root
      .findAllByType('MockPressable' as any)
      .map(node => node.props.accessibilityLabel)
      .filter(Boolean);
    expect(labels).toEqual(
      expect.arrayContaining([
        'Choose coins to spend',
        'Send maximum amount',
        'Paste address',
        'Scan QR code',
      ]),
    );
  });

  it('keeps Max, help, paste, scan, and fee chips at least 48 tall', async () => {
    const renderer = await renderSend();
    const byLabel = (label: string) =>
      renderer.root
        .findAllByType('MockPressable' as any)
        .find(node => node.props.accessibilityLabel === label);
    const flatten = (style: any) =>
      Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style;
    for (const label of [
      'Send maximum amount',
      'Send Bitcoin video guide',
      'Paste address',
      'Scan QR code',
    ]) {
      const node = byLabel(label);
      expect(node).toBeTruthy();
      const style = flatten(node!.props.style);
      expect(style.minHeight).toBeGreaterThanOrEqual(48);
      if (label === 'Send Bitcoin video guide') {
        expect(style.width).toBeGreaterThanOrEqual(48);
        expect(style.height).toBeGreaterThanOrEqual(48);
      }
    }
    jest.useFakeTimers();
    const addressInput = renderer.root
      .findAllByType(TextInput as any)
      .find(node => node.props.accessibilityLabel === 'Recipient Bitcoin Address');
    const amountInput = renderer.root
      .findAllByType(TextInput as any)
      .find(node => node.props.accessibilityLabel === 'Amount in BTC');
    const fiatInput = renderer.root
      .findAllByType(TextInput as any)
      .find(node => node.props.accessibilityLabel === 'Amount in USD');
    expect(flatten(amountInput!.props.style).minHeight).toBeGreaterThanOrEqual(
      48,
    );
    expect(flatten(fiatInput!.props.style).minHeight).toBeGreaterThanOrEqual(48);
    await act(async () => {
      addressInput!.props.onChangeText(FIXTURE_ADDRESS);
      amountInput!.props.onChangeText('0.001');
    });
    const eco = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node =>
        String(node.props.accessibilityLabel || '').startsWith('Eco fee'),
      );
    expect(eco).toBeTruthy();
    expect(eco!.props.accessibilityRole).toBe('button');
    expect(eco!.props.accessibilityState).toEqual(
      expect.objectContaining({selected: expect.any(Boolean)}),
    );
    const ecoStyle = flatten(eco!.props.style);
    expect(ecoStyle.minHeight).toBeGreaterThanOrEqual(48);
    expect(ecoStyle.minWidth).toBeGreaterThanOrEqual(48);
    await act(async () => {
      renderer.unmount();
    });
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('calls Cancel without enabling Send on an empty form', async () => {
    const onClose = jest.fn();
    let renderer: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(
        <SendBitcoinModal
          visible
          onClose={onClose}
          onSend={jest.fn()}
          btcToFiatRate={Big(65000)}
          walletBalance={Big('0.04567891')}
          walletAddress={FIXTURE_ADDRESS}
          selectedCurrency="USD"
        />,
      );
    });
    const cancel = renderer!.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Cancel');
    const send = renderer!.root
      .findAllByType('MockPressable' as any)
      .find(node => node.props.accessibilityLabel === 'Send');
    expect(send!.props.disabled).toBe(true);
    expect(send!.props.accessibilityState).toEqual(
      expect.objectContaining({disabled: true}),
    );
    act(() => {
      cancel!.props.onPress();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
