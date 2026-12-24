jest.mock('../components/AppPressable', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement('MockPressable', props, props.children),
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
jest.mock('../components/TransactionDetailsModal', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      props.visible
        ? React.createElement('MockDetails', {
            txid: props.transaction?.txid,
            isBlurred: props.isBlurred,
          })
        : null,
  };
});
jest.mock('../components/FloatingTabBar', () => ({
  useFloatingScrollPadding: () => 0,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({top: 0, right: 0, bottom: 0, left: 0}),
}));
let mockDarkMode = false;
jest.mock('../theme', () => ({
  lightTheme: {colors: {background: '#ffffff'}},
  useTheme: () => ({
    theme: {
      colors: {
        background: mockDarkMode ? '#121212' : '#ffffff',
        text: mockDarkMode ? '#ffffff' : '#111111',
        textSecondary: mockDarkMode ? '#b0b0b0' : '#666666',
        textOnPrimary: '#ffffff',
        cardBackground: mockDarkMode ? '#1e1e1e' : '#f8f9fa',
        border: mockDarkMode ? '#333333' : '#94a3b8',
        shadowColor: '#000000',
        blackOverlay05: 'rgba(0,0,0,0.05)',
        whiteOverlay10: 'rgba(255,255,255,0.10)',
        sent: mockDarkMode ? '#FF8A80' : '#7F1D1D',
        received: mockDarkMode ? '#81C784' : '#0B6E2F',
        accent: '#f1c40f',
        primary: '#1A2B3C',
        bitcoinOrange: '#F7931A',
        secondary: '#344960',
        white: '#ffffff',
      },
      fontSizes: {xs: 10, sm: 12, base: 14, md: 15, lg: 16},
      fontFamilies: {
        regular: 'Inter-Regular',
        medium: 'Inter-Medium',
        bold: 'Inter-SemiBold',
        monospace: 'JetBrainsMono-Regular',
        monospaceMedium: 'JetBrainsMono-Medium',
      },
    },
  }),
}));
jest.mock('../context/UserContext', () => ({
  useUser: () => ({
    showSats: false,
    balanceFormattingEnabled: true,
  }),
}));
jest.mock('../services/WalletService', () => ({
  WalletService: {
    getInstance: () => ({
      transactionsFromCache: jest.fn(async () => []),
      transactionsFromCacheForWallet: jest.fn(async () => []),
      getHdAddressesWithPaths: jest.fn(async () => []),
    }),
  },
}));
jest.mock('../services/repositories/TransactionRepository', () => ({
  __esModule: true,
  default: {
    getPendingTxMap: jest.fn(() => ({})),
    removePending: jest.fn(),
    applyChainStatus: jest.fn(),
  },
}));
jest.mock('../services/repositories/MerchantLabelRepository', () => ({
  __esModule: true,
  default: {
    resolveForOutboundTx: jest.fn(() => null),
    isVerifiedTx: jest.fn(() => false),
  },
}));
jest.mock('../services/BrantaService', () => ({
  isBrantaEnabled: () => false,
}));
jest.mock('../services/HistoricalPriceService', () => ({
  __esModule: true,
  default: {getHistoricalRate: jest.fn(async () => null)},
  getHistoricalRateKey: (currency: string, blockTime: number) =>
    `${currency}_${blockTime}`,
}));
jest.mock('../services/MempoolClient', () => ({
  __esModule: true,
  default: {get: jest.fn()},
}));
jest.mock('../services/ApiQueue', () => ({
  __esModule: true,
  default: {enqueue: jest.fn()},
}));
jest.mock('../services/sync/TransactionSyncer', () => ({
  __esModule: true,
  default: {syncAddressesAtomic: jest.fn()},
}));
jest.mock('../services/mempoolProvidersStore', () => ({
  isTestnetMempoolApiBase: () => false,
}));
jest.mock('../utils', () => ({
  dbg: jest.fn(),
  presentFiat: (n: number) => n.toFixed(2),
  HapticFeedback: {medium: jest.fn()},
  isCanceledError: () => false,
  formatBitcoinDisplay: (amount: number) => `${amount} BTC`,
}));

import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import TransactionList from '../components/TransactionList';

const FIXTURE_ADDRESS = 'bc1qpilotfixturexxxxxxxxxxxxxxxxxxxxxxxx';
const FIXTURE_SENDER = 'bc1qpilotsenderfixturexxxxxxxxxxxxxxxxxxx';

const RECEIVE_TX = {
  txid: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  vin: [{prevout: {scriptpubkey_address: FIXTURE_SENDER, value: 260000}}],
  vout: [{scriptpubkey_address: FIXTURE_ADDRESS, value: 250000}],
  fee: 10000,
  status: {confirmed: false, block_height: null, block_time: null},
};

const SENT_TX = {
  txid: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  vin: [{prevout: {scriptpubkey_address: FIXTURE_ADDRESS, value: 260000}}],
  vout: [{scriptpubkey_address: FIXTURE_SENDER, value: 250000}],
  fee: 10000,
  status: {confirmed: true, block_height: 900000, block_time: 1700000000},
};

let mounted: TestRenderer.ReactTestRenderer | null = null;

async function renderList(
  isBlurred = false,
  initialTransactions: any[] = [RECEIVE_TX],
) {
  let renderer: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <TransactionList
        addresses={[FIXTURE_ADDRESS]}
        network="mainnet"
        addressType="segwit-native"
        baseApi=""
        onUpdate={async () => {}}
        initialTransactions={initialTransactions}
        selectedCurrency="USD"
        btcRate={65000}
        getCurrencySymbol={() => '$'}
        deferInitialFetch
        isBlurred={isBlurred}
      />,
    );
  });
  mounted = renderer!;
  return renderer!;
}

describe('TransactionList pilot presentation', () => {
  beforeEach(() => {
    mockDarkMode = false;
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      mounted?.unmount();
    });
    mounted = null;
    mockDarkMode = false;
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('keeps Receiving as an unsplit status and shows the fixture amount', async () => {
    const renderer = await renderList(false);
    const status = renderer.root
      .findAll(node => node.props?.children === 'Receiving')
      .find(node => node.props.numberOfLines === 1);
    expect(status).toBeTruthy();
    expect(status!.props.textBreakStrategy).toBe('simple');
    expect(status!.props.lineBreakStrategyIOS).toBe('standard');
    expect(status!.props.ellipsizeMode).toBe('clip');
    const labels = renderer.root
      .findAllByType('MockPressable' as any)
      .map(node => node.props.accessibilityLabel)
      .filter(Boolean);
    expect(labels.some((label: string) => label.includes('0.0025 BTC'))).toBe(
      true,
    );
    expect(labels.some((label: string) => label.includes('amount hidden'))).toBe(
      false,
    );
    const amount = renderer.root
      .findAll(node => node.props?.children === '+0.0025 BTC')
      .find(node => node.props.style);
    expect(amount).toBeTruthy();
    const amountStyle = Array.isArray(amount!.props.style)
      ? Object.assign({}, ...amount!.props.style.filter(Boolean))
      : amount!.props.style;
    expect(amountStyle.color).toBe('#0B6E2F');
  });

  it('uses theme tokens for sent amounts in the dark theme', async () => {
    mockDarkMode = true;
    const renderer = await renderList(false, [SENT_TX]);
    const labels = renderer.root
      .findAllByType('MockPressable' as any)
      .map(node => node.props.accessibilityLabel)
      .filter(Boolean);
    expect(labels.some((label: string) => label.startsWith('Sent,'))).toBe(
      true,
    );
    const amount = renderer.root
      .findAll(
        node =>
          typeof node.props?.children === 'string' &&
          node.props.children.startsWith('-') &&
          node.props.style,
      )
      .find(node => node.props.children.includes('BTC'));
    expect(amount).toBeTruthy();
    const amountStyle = Array.isArray(amount!.props.style)
      ? Object.assign({}, ...amount!.props.style.filter(Boolean))
      : amount!.props.style;
    expect(amountStyle.color).toBe('#FF8A80');
  });

  it('keeps received amounts readable in the dark theme', async () => {
    mockDarkMode = true;
    const renderer = await renderList(false);
    const amount = renderer.root
      .findAll(node => node.props?.children === '+0.0025 BTC')
      .find(node => node.props.style);
    expect(amount).toBeTruthy();
    const amountStyle = Array.isArray(amount!.props.style)
      ? Object.assign({}, ...amount!.props.style.filter(Boolean))
      : amount!.props.style;
    expect(amountStyle.color).toBe('#81C784');
  });

  it('masks amounts in the row label and visible text', async () => {
    const renderer = await renderList(true);
    const labels = renderer.root
      .findAllByType('MockPressable' as any)
      .map(node => node.props.accessibilityLabel)
      .filter(Boolean);
    expect(labels.some((label: string) => label.includes('amount hidden'))).toBe(
      true,
    );
    expect(labels.some((label: string) => label.includes('0.0025'))).toBe(false);
    const visible = renderer.root
      .findAll(node => node.props?.children === '***')
      .map(node => node.props.children);
    expect(visible.length).toBeGreaterThan(0);
  });

  it('opens details from the row without changing the fixture txid', async () => {
    const renderer = await renderList(false);
    const row = renderer.root
      .findAllByType('MockPressable' as any)
      .find(node =>
        String(node.props.accessibilityLabel || '').includes('amount hidden')
          ? false
          : String(node.props.accessibilityLabel || '').length > 0,
      );
    expect(row).toBeTruthy();
    await act(async () => {
      row!.props.onPress();
    });
    const details = renderer.root.findByType('MockDetails' as any);
    expect(details.props.txid).toBe(RECEIVE_TX.txid);
  });
});
