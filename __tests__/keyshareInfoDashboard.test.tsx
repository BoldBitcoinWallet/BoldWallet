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
jest.mock('../components/Styles', () => ({createStyles: () => ({})}));
jest.mock('../components/DissolveFade', () => {
  const React = require('react');
  return {
    DissolveFade: (props: any) =>
      React.createElement(React.Fragment, null, props.children),
    DISSOLVE_FADE: false,
  };
});
jest.mock('../components/FloatingTabBar', () => ({
  useFloatingScrollPadding: () => 0,
}));
jest.mock('../components/KeyshareJsonTree', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../components/QRCodeModal', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      props.visible
        ? React.createElement('MockQRModal', {
            title: props.title,
            value: props.value,
          })
        : null,
  };
});
jest.mock('../components/QRScanner', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('react-native-reanimated', () => {
  const {View, Text} = require('react-native');
  return {
    __esModule: true,
    default: {View, Text, createAnimatedComponent: (c: any) => c},
    useSharedValue: (v: any) => ({value: v}),
    withTiming: (v: any) => v,
    useAnimatedStyle: (fn: any) => fn(),
    useDerivedValue: (fn: any) => ({value: fn()}),
    interpolate: () => 0,
  };
});
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaView: ({children, ...props}: any) =>
      React.createElement('SafeAreaView', props, children),
    useSafeAreaInsets: () => ({top: 0, right: 0, bottom: 0, left: 0}),
  };
});
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: any) => {
    const React = require('react');
    // Test stand-in for focus lifecycle: run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useEffect(cb, []);
  },
}));
jest.mock('../native_modules', () => ({
  BBMTLibNativeModule: {
    sha256: jest.fn(async () => 'a'.repeat(64)),
    getKeyshareStructureRedacted: jest.fn(async () => null),
  },
}));
jest.mock('../theme', () => ({
  useTheme: () => ({
    isLight: true,
    theme: {
      colors: {
        background: '#ffffff',
        cardBackground: '#f8f9fa',
        border: '#DCE3EA',
        text: '#111111',
        textSecondary: '#586778',
        primary: '#1A2B3C',
        secondary: '#344960',
        accent: '#006B60',
        bitcoinOrange: '#F7931A',
        warning: '#FFA500',
        danger: '#B43237',
        success: '#067455',
        white: '#ffffff',
        shadowColor: '#000000',
        disabledText: '#777777',
        blackOverlay05: 'rgba(0,0,0,0.05)',
        whiteOverlay08: 'rgba(255,255,255,0.08)',
        whiteOverlay30: 'rgba(255,255,255,0.30)',
      },
      fontSizes: {xs: 10, sm: 12, base: 14, lg: 16, xl: 18},
      fontFamilies: {
        regular: 'Inter-Regular',
        medium: 'Inter-Medium',
        bold: 'Inter-SemiBold',
        monospace: 'JetBrainsMono-Regular',
        monospaceBold: 'JetBrainsMono-Bold',
      },
    },
  }),
}));
jest.mock('../theme/utils', () => ({getFontStyle: () => ({})}));
jest.mock('../utils', () => ({
  dbg: jest.fn(),
  formatKeyshareCreatedAt: (v: any) => (v ? 'Jan 1, 2026' : null),
  formatKeyshareCreatedAtLong: () => 'January 1, 2026',
  generateAllOutputDescriptors: jest.fn(async () => ({
    legacy: '',
    segwitNative: '',
    segwitCompatible: '',
  })),
}));
jest.mock('../utils/keyshareDevView', () => ({
  parseKeyshareJsonForDevView: jest.fn(() => ({error: 'none'})),
  prettyPrintKeyshareJson: jest.fn(() => ''),
  formatKeyshareMetadataForCopy: jest.fn(() => ''),
}));
jest.mock('../utils/fingerprintPillColors', () => ({
  colorsFromWalletFingerprint: () => ({bandBackgroundColor: '#123456'}),
}));
jest.mock('../services/devDebug', () => ({
  isDevDebugEnabled: jest.fn(async () => false),
}));
jest.mock('../services/walletBiometricAuth', () => ({
  promptWalletBiometricAuth: jest.fn(async () => true),
  WALLET_SENSITIVE_ACTION_AUTH: {viewKeyshareStructure: {}},
}));
jest.mock('../services/deviceIntegrity', () => ({
  confirmDeviceIntegrityForSensitiveAction: jest.fn(async () => true),
}));
jest.mock('../services/appPrompt', () => ({
  confirmAppPrompt: jest.fn(async () => false),
  showAppNotice: jest.fn(),
}));
jest.mock('../utils/extensionBind', () => ({
  parsePairingCodeFromScannedData: jest.fn(() => null),
  computeExtensionBindResponseQr: jest.fn(),
  descriptorsForBothNetworks: jest.fn(),
  encodeExtensionBindQrPayload: jest.fn(),
  sameExtensionBindNetwork: jest.fn(() => true),
}));
jest.mock('../services/chaincodeReader', () => ({
  resolveChaincodeHex: jest.fn(async () => 'ab'.repeat(32)),
}));
jest.mock('@react-native-clipboard/clipboard', () => ({
  __esModule: true,
  default: {setString: jest.fn()},
}));
jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {open: jest.fn()},
}));
jest.mock('react-native-fs', () => ({TemporaryDirectoryPath: '/tmp'}));
jest.mock('../services/rnfsSafe', () => ({safeUnlink: jest.fn()}));

import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import Toast from 'react-native-toast-message';
import KeyshareInfoContent from '../components/KeyshareInfoContent';

const INFO = {
  label: 'KeyShare1',
  supportsLocal: true,
  supportsNostr: true,
  type: 'duo' as const,
  tssBackend: 'dkls23' as const,
  tssBackendLabel: 'DKLs23 (libtss)',
  pubKey: '02'.padEnd(66, 'a'),
  chainCode: 'ab'.repeat(32),
  fingerprint: 'abcd1234',
  npub: 'npub1fixturexxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  createdAt: 1767225600000,
  outputDescriptors: {
    legacy: 'pkh(fixture)',
    segwitNative: 'wpkh(fixture)',
    segwitCompatible: 'sh(wpkh(fixture))',
  },
};

async function renderInfo() {
  let renderer: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <KeyshareInfoContent keyshareInfo={INFO as any} network="mainnet" />,
    );
  });
  return renderer!;
}

function flattenText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(flattenText).join('');
  return '';
}

function allText(renderer: TestRenderer.ReactTestRenderer): string {
  return renderer.root
    .findAll(node => node.props?.children != null)
    .map(node => flattenText(node.props.children))
    .join(' ');
}

function pressableByLabel(renderer: TestRenderer.ReactTestRenderer, label: string) {
  return renderer.root
    .findAllByType('MockPressable' as any)
    .find(node => node.props.accessibilityLabel === label);
}

describe('KeyshareInfoContent dashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows identity tiles and capability indicators without expanding anything', async () => {
    const renderer = await renderInfo();
    const text = allText(renderer);
    expect(text).toContain('ABCD1234');
    expect(text).toContain('Duo • 2 devices');
    expect(text).toContain('DKLs23 (libtss)');
    expect(text).toContain('KeyShare1');
    expect(text).toContain('Jan 1, 2026');
    expect(text).toContain('LAN / Hotspot');
    expect(text).toContain('✓ Supported');
    expect(text).not.toContain('NPub');
    expect(text).not.toContain('Your wallet');
    expect(text).not.toContain('Keyshare ID');
    expect(text).not.toContain('Wallet type');
    expect(text).not.toContain('Wallet Information');
    expect(text).not.toContain('Capabilities');
  });

  it('keeps extension content collapsed until its header is pressed', async () => {
    const renderer = await renderInfo();
    expect(allText(renderer)).toContain('Bold Web • Extension');
    expect(allText(renderer)).not.toContain('Bind Extension');
    const title = renderer.root.findAll(
      node => node.props?.children === 'Bold Web • Extension',
    )[0];
    let header: any = title;
    while (header && header.type !== 'MockPressable') header = header.parent;
    expect(header).toBeTruthy();
    await act(async () => {
      header!.props.onPress();
    });
    expect(allText(renderer)).toContain('Bind Extension');
  });

  it('preserves detail press handlers on dashboard cards', async () => {
    const renderer = await renderInfo();
    const fingerprint = pressableByLabel(renderer, 'Fingerprint ABCD1234');
    expect(fingerprint).toBeTruthy();
    await act(async () => {
      fingerprint!.props.onPress();
    });
    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({text1: 'Wallet ID Verification'}),
    );
    const lan = pressableByLabel(renderer, 'LAN / Hotspot, Supported');
    await act(async () => {
      lan!.props.onPress();
    });
    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({text1: 'LAN / Hotspot Support'}),
    );
  });

  it('opens the NPub modal only from the Nostr chip', async () => {
    const renderer = await renderInfo();
    expect(renderer.root.findAllByType('MockQRModal' as any)).toHaveLength(0);
    const nostr = pressableByLabel(renderer, 'Nostr, Supported');
    expect(nostr).toBeTruthy();
    await act(async () => {
      nostr!.props.onPress();
    });
    const modal = renderer.root.findByType('MockQRModal' as any);
    expect(modal.props.title).toBe('Nostr • Public Key (NPub)');
    expect(modal.props.value).toBe(INFO.npub);
  });
});
