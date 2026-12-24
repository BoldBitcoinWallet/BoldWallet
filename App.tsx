// App.tsx
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import type {LinkingOptions, NavigationContainerRef} from '@react-navigation/native';
import type {BottomTabHeaderProps} from '@react-navigation/bottom-tabs';
import type {NativeStackHeaderProps} from '@react-navigation/native-stack';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {enableScreens} from 'react-native-screens';
import {Image, useWindowDimensions} from 'react-native';
import ShowcaseScreen from './screens/ShowcaseScreen';
import WalletSetupScreen from './screens/WalletSetupScreen';
import WalletHome from './screens/WalletHome';
import MempoolPlaygroundScreen from './screens/MempoolPlaygroundScreen';
import UtxosScreen from './screens/UtxosScreen';
import AddressesScreen from './screens/AddressesScreen';
import PSBTScreen from './screens/PSBTScreen';
import DeviceScreen from './screens/DeviceScreen';
import LoadingScreen from './screens/LoadingScreen';
import {ThemeProvider, useTheme} from './theme';
import {WalletProvider} from './context/WalletContext';
import {UserProvider, useUser} from './context/UserContext';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {initializeHaptics} from './utils';
import {TabEnterView} from './services/tabFade';
import database from './services/Database';
import {runMigrationIfNeeded} from './services/LocalCacheMigration';
import {migrateEncryptedPrefsIfNeeded} from './services/encryptedPrefsMigration';
import {runBrantaVerifiedBackfillIfNeeded} from './services/BrantaVerifiedBackfill';
import {
  maybePromptPostMigrationBackup,
  runEnvelopeMigrationIfNeeded,
} from './services/keyshareEnvelopeMigration';
import {
  repairGg18QuotedBigIntsInStorage,
  repairGg18QuotedBigIntsViaNative,
} from './services/gg18KeyshareBigIntRepair';
import ErrorBoundary from './components/ErrorBoundary';
import {
  ActivityIndicator,
  Alert,
  AppState,
  EmitterSubscription,
  NativeEventEmitter,
  Platform,
  DeviceEventEmitter,
  View,
  Text,
  StyleSheet,
  type GestureResponderEvent,
} from 'react-native';
import AppPressable from './components/AppPressable';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import LinearGradient from 'react-native-linear-gradient';
import WalletSettings from './screens/WalletSettings';
import {NativeModules} from 'react-native';
import {dbg, resolveInitialWalletRoute} from './utils';
import MobilesPairing from './screens/MobilesPairing';
import MobileNostrPairing from './screens/MobileNostrPairing';
import UserPreferenceScreen from './screens/UserPreferenceScreen';
import {CustomHeader} from './components/Header';
import Toast from 'react-native-toast-message';
import {createToastConfig} from './utils/toastConfig';
import {promptWalletBiometricAuth} from './services/walletBiometricAuth';
import IncomingShareHandler from './components/IncomingShareHandler';
import IncomingUrlHandler from './components/IncomingUrlHandler';
import AppPromptHost from './components/AppPromptHost';
import WalletOfflineSandboxHost from './components/WalletOfflineSandboxHost';
import {installWalletOnlineNetworkGuard} from './services/walletOnlineStore';
import {installNativeMempoolRequestTrace} from './services/mempoolRequestLog';
import {useNavMenuOrder, useNavMenuStyle} from './services/navMenuStore';
import {isMpcKeepAliveActive} from './services/mpcKeepAlive';
import {isAirgapImportSessionActive} from './services/airgapImportSession';
import {
  getWalletAutoLock,
  shouldAutoLockOnResume,
} from './services/walletAutoLock';
import FloatingTabBar, {
  DOCKED_TAB_BAR_CONTENT_HEIGHT,
  floatingPillBorderWidth,
  FLOATING_TAB_BAR_CONTENT_HEIGHT,
} from './components/FloatingTabBar';
import {
  startProviderHealthPoller,
  setProviderHealthApiBase,
} from './services/providerHealthPoller';
// Initialize react-native-screens for Fabric compatibility
enableScreens(true);
installWalletOnlineNetworkGuard();
installNativeMempoolRequestTrace();
const {BBMTLibNativeModule} = NativeModules;
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/** Starts the 30s provider tip probe once UserContext has an API base. */
function ProviderHealthPollerHost() {
  const {activeApiProvider} = useUser();
  useEffect(() => {
    startProviderHealthPoller(activeApiProvider || '');
    if (activeApiProvider) {
      setProviderHealthApiBase(activeApiProvider);
    }
  }, [activeApiProvider]);
  return null;
}

const linking: LinkingOptions<any> = {
  prefixes: ['boldwallet://', 'bitcoin:'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Wallet: 'wallet',
          PSBT: 'psbt',
        },
      },
    },
  },
};

// Debug logging state (session-only, not persisted)
// Default: false (logs suppressed even in __DEV__)
// This is a module-level variable that can be set from WalletSettings
let debugLoggingEnabledRef = {current: false};

// Store original console methods before they get disabled
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
  debug: console.debug,
  info: console.info,
  trace: console.trace,
};

// Export functions to control debug logging from other modules
export const setDebugLoggingEnabled = (enabled: boolean) => {
  debugLoggingEnabledRef.current = enabled;
};

export const isDebugLoggingEnabled = () => {
  return debugLoggingEnabledRef.current;
};
/** Tab + stack headers both pass props here; CustomHeader is typed for native stack only. */
type AppNavigationHeaderProps =
  | NativeStackHeaderProps
  | BottomTabHeaderProps;

const renderAppHeader =
  (height: number) => (props: AppNavigationHeaderProps) => (
    <CustomHeader {...(props as NativeStackHeaderProps)} height={height} />
  );

// Custom header components with configurable height
const HomeHeader = renderAppHeader(60);
const WelcomeHeader = renderAppHeader(60);
const WalletSetupHeader = renderAppHeader(60);
const DevicesPairingHeader = renderAppHeader(60);
const NostrConnectHeader = renderAppHeader(60);

const TAB_BAR_ICON_SIZE = 22;

const tabBarIcons = {
  Device: require('./assets/key-icon.png'),
  Wallet: require('./assets/wallet-icon.png'),
  Playground: require('./assets/mempool-icon.png'),
  Utxos: require('./assets/utxo-icon.png'),
  Addresses: require('./assets/addresses-icon.png'),
  PSBT: require('./assets/cosign-icon.png'),
  Settings: require('./assets/settings-icon.png'),
};

const TabBarIcon = ({
  name,
  color,
  size = TAB_BAR_ICON_SIZE,
}: {
  name: keyof typeof tabBarIcons;
  color: string;
  size?: number;
}) => {
  const inset = 1;
  const iconSize = size - inset * 2;
  return (
    <View style={tabBarStyles.tabBarIconInner}>
      <Image
        source={tabBarIcons[name]}
        style={{width: iconSize, height: iconSize, tintColor: color}}
        resizeMode="contain"
      />
    </View>
  );
};

const TabBarIconDevice = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Device"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconWallet = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Wallet"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconPlayground = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Playground"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconUtxos = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Utxos"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconAddresses = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Addresses"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconPSBT = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="PSBT"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);
const TabBarIconSettings = (props: {color: string; size?: number}) => (
  <TabBarIcon
    name="Settings"
    color={props.color}
    size={props.size ?? TAB_BAR_ICON_SIZE}
  />
);

const TAB_BAR_BUTTON_BORDER_RADIUS = 12;

const tabBarStyles = StyleSheet.create({
  mainTabsContainer: {flex: 1},
  tabBarButtonInner: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TAB_BAR_BUTTON_BORDER_RADIUS,
    overflow: 'hidden',
    padding: 12,
  },
  activeTabBgLight: {backgroundColor: 'rgba(0,0,0,0.06)'},
  activeTabBgDark: {backgroundColor: 'rgba(255,255,255,0.08)'},
  tabBarIcon: {
    width: TAB_BAR_ICON_SIZE,
    height: TAB_BAR_ICON_SIZE,
    marginBottom: 2,
    overflow: 'visible' as const,
  },
  tabBarIconInner: {
    width: TAB_BAR_ICON_SIZE,
    height: TAB_BAR_ICON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarLabel: {
    textAlign: 'center',
  },
  tabBarLabelWrapper: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  tabBarLabelText: {
    width: '100%',
    textAlign: 'center',
  },
  tabBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const TabBarLabel = ({color, children}: {color: string; children: string}) => {
  const {theme} = useTheme();
  const labelTypography = {
    fontSize: theme.fontSizes?.xs || 10,
    fontFamily: theme.fontFamilies?.medium,
    color,
  };
  return (
    <View style={tabBarStyles.tabBarLabelWrapper}>
      <Text
        style={[
          tabBarStyles.tabBarLabel,
          tabBarStyles.tabBarLabelText,
          labelTypography,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}>
        {children}
      </Text>
    </View>
  );
};

type TabBarButtonProps = Record<string, unknown> & {isDarkMode?: boolean};

const TabBarButton = (props: TabBarButtonProps) => {
  const {style, accessibilityState, isDarkMode, onPress, ...rest} = props;
  const selected = (accessibilityState as {selected?: boolean})?.selected;
  const activeBg =
    isDarkMode === true
      ? tabBarStyles.activeTabBgDark
      : tabBarStyles.activeTabBgLight;
  const handlePress = useCallback(
    (e: GestureResponderEvent) => {
      (onPress as (e: GestureResponderEvent) => void)?.(e);
    },
    [onPress],
  );
  return (
    <View style={[style as object, selected && activeBg]}>
      <AppPressable
        {...(rest as object)}
        onPress={handlePress}
        style={tabBarStyles.tabBarButtonInner}
      />
    </View>
  );
};

const LOCK_BUTTON_SIZE = 56;

function LockWalletButton({bottom}: {bottom: number}) {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const isLight = theme.colors.background === '#ffffff';
  const ring = floatingPillBorderWidth(!isLight);
  const position = {
    position: 'absolute' as const,
    right: 24 + insets.right,
    bottom,
    zIndex: 1000,
  };
  const innerSize = LOCK_BUTTON_SIZE - ring * 2;
  // The ring is its own circle. A border on the clipped blur view gets
  // shaved off along the curve, so the stroke looks broken.
  const ringStyle = {
    ...position,
    width: LOCK_BUTTON_SIZE,
    height: LOCK_BUTTON_SIZE,
    borderRadius: LOCK_BUTTON_SIZE / 2,
    borderWidth: ring,
    borderColor: isLight ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.55)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
  };
  const fillStyle = {
    width: innerSize,
    height: innerSize,
    borderRadius: innerSize / 2,
    overflow: 'hidden' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor:
      Platform.OS === 'ios'
        ? 'transparent'
        : isLight
          ? 'rgba(255,255,255,0.82)'
          : 'rgba(44,44,48,0.86)',
  };
  const glassSheenColors = isLight
    ? ([
        'rgba(255,255,255,0.28)',
        'rgba(255,255,255,0.1)',
        'rgba(255,255,255,0)',
      ] as const)
    : ([
        'rgba(255,255,255,0.05)',
        'rgba(255,255,255,0.02)',
        'rgba(255,255,255,0)',
      ] as const);
  const iconStyle = {
    width: 24,
    height: 24,
    tintColor: theme.colors.bitcoinOrange,
    resizeMode: 'contain' as const,
  };
  const icon = (
    <Image source={require('./assets/locker-icon.png')} style={iconStyle} />
  );
  const onPress = () => {
    DeviceEventEmitter.emit('app:reload');
  };
  const a11y = {
    accessible: true as const,
    accessibilityRole: 'button' as const,
    accessibilityLabel: 'Lock wallet',
    accessibilityHint: 'Locks the wallet',
  };
  const glass = (
    <View style={fillStyle}>
      {Platform.OS === 'ios' ? (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType={
            isLight ? 'systemThinMaterialLight' : 'systemThinMaterialDark'
          }
          blurAmount={32}
          overlayColor={
            isLight ? 'rgba(255,255,255,0.46)' : 'rgba(28,28,32,0.42)'
          }
          reducedTransparencyFallbackColor={
            isLight ? 'rgba(255,255,255,0.88)' : 'rgba(44,44,48,0.92)'
          }
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={[...glassSheenColors]}
        locations={[0, 0.62, 1]}
        style={StyleSheet.absoluteFill}
      />
      {icon}
    </View>
  );
  return (
    <AppPressable style={ringStyle} onPress={onPress} {...a11y}>
      {glass}
    </AppPressable>
  );
}

const MainTabs = () => {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const menuStyle = useNavMenuStyle();
  const menuOrder = useNavMenuOrder();
  const isFloatingMenu = menuStyle === 'floating';
  const isDarkMode = theme.colors.background !== '#ffffff';
  const lockFabOverlayStyle = {
    position: 'absolute' as const,
    right: 0,
    bottom: 0,
    left: 0,
    top: 0,
    zIndex: 999,
    elevation: 8,
    backgroundColor: 'transparent',
    pointerEvents: 'box-none' as const,
  };
  // Docked: sit above the labeled bar. Floating: sit just above the icon pill.
  const lockFabBottom = isFloatingMenu
    ? FLOATING_TAB_BAR_CONTENT_HEIGHT + Math.max(insets.bottom, 0) + 28
    : DOCKED_TAB_BAR_CONTENT_HEIGHT + insets.bottom + 16;
  const renderTabBarButton = useCallback(
    (props: Record<string, unknown>) => (
      <TabBarButton {...props} isDarkMode={isDarkMode} />
    ),
    [isDarkMode],
  );
  // Remount on style change so the bar's mount-initialized animated
  // geometry (width, height, label slot, opacity) starts from the new
  // mode instead of transitioning from stale floating values.
  const renderFloatingTabBar = useCallback(
    (props: React.ComponentProps<typeof FloatingTabBar>) => (
      <FloatingTabBar key={menuStyle} {...props} />
    ),
    [menuStyle],
  );
  const {
    activeNetwork,
    showMempoolPlayground,
    showUtxosTab,
    showAddressesTab,
    showPsbtTab,
    showWalletTab,
  } = useUser();
  const showPlayTab = activeNetwork === 'mainnet' && showMempoolPlayground;
  const initialTab = showWalletTab ? 'Wallet' : showPsbtTab ? 'PSBT' : 'Device';
  const renderTabScreenLayout = useCallback(
    ({children}: {children: React.ReactNode}) => (
      <TabEnterView>{children}</TabEnterView>
    ),
    [],
  );
  return (
    <View
      style={[
        tabBarStyles.mainTabsContainer,
        {backgroundColor: theme.colors.background},
      ]}>
      <Tab.Navigator
        initialRouteName={initialTab}
        tabBar={renderFloatingTabBar}
        screenLayout={renderTabScreenLayout}
        screenOptions={{
          headerShown: true,
          headerLeft: () => null,
          headerTitle: '',
          headerTitleAlign: 'left',
          tabBarStyle: isFloatingMenu
            ? {
                position: 'absolute',
                backgroundColor: 'transparent',
                borderTopWidth: 0,
                elevation: 0,
                shadowOpacity: 0,
                // Reserve no layout height — FloatingTabBar overlays screens.
                height: 0,
              }
            : {
                backgroundColor: 'transparent',
                borderTopWidth: 0,
                elevation: 0,
                shadowOpacity: 0,
              },
          tabBarActiveTintColor: isDarkMode
            ? theme.colors.text
            : theme.colors.primary || theme.colors.text,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarIconStyle: tabBarStyles.tabBarIcon,
          tabBarLabelStyle: tabBarStyles.tabBarLabel,
          tabBarItemStyle: tabBarStyles.tabBarItem,
          tabBarAllowFontScaling: false,
          tabBarButton: renderTabBarButton,
          tabBarLabel: TabBarLabel,
          // Keep the navigator switch instant so only one native screen is
          // ever mounted. TabEnterView animates the newly shown screen.
          animation: 'none',
          sceneStyle: {backgroundColor: theme.colors.background},
        }}>
        {menuOrder
          .filter(name => {
            if (name === 'PSBT') {
              return showPsbtTab;
            }
            if (name === 'Wallet') {
              return showWalletTab;
            }
            if (name === 'Playground') {
              return showPlayTab;
            }
            if (name === 'Utxos') {
              return showUtxosTab;
            }
            if (name === 'Addresses') {
              return showAddressesTab;
            }
            return true;
          })
          .map(name => {
            if (name === 'Device') {
              return (
                <Tab.Screen
                  key="Device"
                  name="Device"
                  component={DeviceScreen}
                  options={{
                    headerShown: false,
                    tabBarLabel: 'Device',
                    tabBarIcon: TabBarIconDevice,
                  }}
                />
              );
            }
            if (name === 'PSBT') {
              return (
                <Tab.Screen
                  key="PSBT"
                  name="PSBT"
                  component={PSBTScreen}
                  options={{
                    headerShown: false,
                    tabBarLabel: 'PSBT',
                    tabBarIcon: TabBarIconPSBT,
                  }}
                />
              );
            }
            if (name === 'Wallet') {
              return (
                <Tab.Screen
                  key="Wallet"
                  name="Wallet"
                  component={WalletHome}
                  options={{
                    header: HomeHeader,
                    tabBarLabel: 'Wallet',
                    tabBarIcon: TabBarIconWallet,
                  }}
                />
              );
            }
            if (name === 'Playground') {
              return (
                <Tab.Screen
                  key="Playground"
                  name="Playground"
                  component={MempoolPlaygroundScreen}
                  options={{
                    header: HomeHeader,
                    tabBarLabel: 'Play',
                    tabBarIcon: TabBarIconPlayground,
                  }}
                />
              );
            }
            if (name === 'Utxos') {
              return (
                <Tab.Screen
                  key="Utxos"
                  name="Utxos"
                  component={UtxosScreen}
                  options={{
                    header: HomeHeader,
                    tabBarLabel: 'UTXOs',
                    tabBarIcon: TabBarIconUtxos,
                  }}
                />
              );
            }
            if (name === 'Addresses') {
              return (
                <Tab.Screen
                  key="Addresses"
                  name="Addresses"
                  component={AddressesScreen}
                  options={{
                    header: HomeHeader,
                    tabBarLabel: 'Addresses',
                    tabBarIcon: TabBarIconAddresses,
                  }}
                />
              );
            }
            return (
              <Tab.Screen
                key="Settings"
                name="Settings"
                component={WalletSettings}
                options={{
                  headerShown: false,
                  tabBarLabel: 'Settings',
                  tabBarIcon: TabBarIconSettings,
                }}
              />
            );
          })}
      </Tab.Navigator>
      <View style={lockFabOverlayStyle} pointerEvents="box-none">
        <LockWalletButton bottom={lockFabBottom} />
      </View>
    </View>
  );
};

const App = () => {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  /** F15b-1: blocking envelope-migration status at bootstrap. */
  const [migrationSecuring, setMigrationSecuring] = useState(false);
  /** F15b-1: Q2 one-time backup prompt, shown once wallet UI is up. */
  const [backupPromptPending, setBackupPromptPending] = useState(false);
  /** Remount wallet UI after lock (keeps UserProvider — avoids keychain reads while locked). */
  const [contentResetKey, setContentResetKey] = useState(0);
  /** Full remount including UserProvider (wallet delete / import only). */
  const [userProviderResetKey, setUserProviderResetKey] = useState(0);
  const unlockInFlightRef = useRef(false);
  // Initialize debug logging state from module-level ref
  const [debugLoggingEnabled, setDebugLoggingEnabledState] = useState(
    debugLoggingEnabledRef.current,
  );
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      'app:reload',
      async (payload?: {revalidateRoute?: boolean}) => {
        if (Platform.OS === 'android') {
          try {
            require('rn-barcode-zxing-scan').default?.stopQrReader?.();
          } catch {
            // Native module unavailable — non-fatal
          }
        }
        setIsAuthenticated(false);
        setDebugLoggingEnabledState(debugLoggingEnabledRef.current);
        // Resolve route before remounting navigation so unlock never lands with initialRoute null.
        try {
          const route = await resolveInitialWalletRoute();
          setInitialRoute(route);
        } catch {
          setInitialRoute('Welcome');
        }
        setContentResetKey(k => k + 1);
        if (payload?.revalidateRoute) {
          setUserProviderResetKey(k => k + 1);
        }
      },
    );
    return () => sub.remove();
  }, []);
  // Auto lock: measure time away on background → lock on resume (or instantly).
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    let leftAt: number | null = null;
    const sub = AppState.addEventListener('change', next => {
      if (next === 'background') {
        if (isAirgapImportSessionActive()) {
          leftAt = null;
          return;
        }
        leftAt = Date.now();
        if (isMpcKeepAliveActive()) {
          return;
        }
        if (getWalletAutoLock() === 'instant') {
          leftAt = null;
          DeviceEventEmitter.emit('app:reload');
        }
        return;
      }
      if (next !== 'active' || leftAt == null) {
        return;
      }
      const awayMs = Date.now() - leftAt;
      leftAt = null;
      if (isMpcKeepAliveActive() || isAirgapImportSessionActive()) {
        return;
      }
      if (shouldAutoLockOnResume(getWalletAutoLock(), awayMs)) {
        DeviceEventEmitter.emit('app:reload');
      }
    });
    return () => sub.remove();
  }, [isAuthenticated]);
  useEffect(() => {
    initializeHaptics();
    const checkWallet = async () => {
      // Open SQLite database and run one-time LocalCache → SQLite migration.
      // Wrapped in try/catch so a DB failure never blocks app startup.
      try {
        await database.open();
        dbg('App: SQLite database ready');
        await runMigrationIfNeeded();
        await migrateEncryptedPrefsIfNeeded();
        await runBrantaVerifiedBackfillIfNeeded();
      } catch (dbErr) {
        dbg('App: Database init error (non-fatal):', dbErr);
      }
      // Detect+repair GG18 *big.Int JSON corruption (quoted strings
      // fixable; scientific_float logged as unrecoverable).
      try {
        await repairGg18QuotedBigIntsInStorage();
      } catch (healErr) {
        dbg('App: gg18BigIntRepair plaintext skipped', healErr);
      }
      // F15b-1 (§1.5 step 7): idempotent envelope migration with a
      // blocking status. Non-fatal — reads self-heal inline.
      let migrated = false;
      setMigrationSecuring(true);
      try {
        migrated = (await runEnvelopeMigrationIfNeeded()).migrated;
      } finally {
        setMigrationSecuring(false);
      }
      // Native detect+heal covers enveloped blobs (JS cannot inspect).
      try {
        await repairGg18QuotedBigIntsViaNative();
      } catch (nativeHealErr) {
        dbg('App: gg18BigIntRepair native skipped', nativeHealErr);
      }
      try {
        const route = await resolveInitialWalletRoute();
        dbg('Setting initial route to:', route);
        setInitialRoute(route);
        if (migrated) {
          setBackupPromptPending(true);
        }
      } catch (error) {
        dbg('Error in initializeApp:', error);
        setInitialRoute('Welcome');
      }
    };
    checkWallet();
  }, []);
  useEffect(() => {
    let subscription: EmitterSubscription | undefined;
    // Sync ref with state to ensure consistency
    debugLoggingEnabledRef.current = debugLoggingEnabled;
    // Always disable logging by default (even in __DEV__)
    // Only enable if explicitly toggled via debug setting
    if (!__DEV__ && !debugLoggingEnabled) {
      BBMTLibNativeModule.disableLogging('ok')
        .then((feedback: any) => {
          if (feedback === 'ok') {
            // Restore console methods temporarily to log the message
            console.log = originalConsole.log;
            console.log('[DEBUG] Logging disabled');
            // Now disable console methods
            console.log = () => {};
            console.warn = () => {};
            console.error = () => {};
            console.debug = () => {};
            console.info = () => {};
            console.trace = () => {};
          } else {
            console.warn('could not disable logging');
          }
        })
        .catch((e: Error) => {
          // Restore console.log temporarily to log the error
          console.log = originalConsole.log;
          console.log('error while disabling logging', e);
          // Disable again
          console.log = () => {};
        });
    } else {
      // Restore original console methods first (they might be disabled from previous state)
      console.log = originalConsole.log;
      console.warn = originalConsole.warn;
      console.error = originalConsole.error;
      console.debug = originalConsole.debug;
      console.info = originalConsole.info;
      console.trace = originalConsole.trace;
      // Now we can log the enabled message
      console.log('[DEBUG] Logging enabled');
      // Debug logging enabled - set up native log listeners
      const logEmitter = new NativeEventEmitter(BBMTLibNativeModule);
      if (Platform.OS === 'android') {
        logEmitter.removeAllListeners('BBMT_DROID');
        subscription = logEmitter.addListener('BBMT_DROID', async log => {
          dbg('BBMT_DROID', log.tag, log.message);
        });
      }
      if (Platform.OS === 'ios') {
        logEmitter.removeAllListeners('BBMT_APPLE');
        subscription = logEmitter.addListener('BBMT_APPLE', async log => {
          dbg('BBMT_APPLE', log);
        });
      }
    }
    return () => {
      subscription?.remove();
    };
  }, [debugLoggingEnabled]);
  const authenticateUser = async () => {
    if (unlockInFlightRef.current) {
      return;
    }
    unlockInFlightRef.current = true;
    dbg('Starting authentication...');
    try {
      const success = await promptWalletBiometricAuth({
        showFailureAlert: false,
      });
      if (!success) {
        dbg('Biometric authentication failed');
        Alert.alert(
          'Authentication Failed',
          'Unable to authenticate. Please try again.',
          [
            {
              text: 'Retry',
              onPress: () => {
                authenticateUser();
              },
            },
          ],
          {cancelable: false},
        );
        return;
      }
      dbg('Biometric authentication successful');
      try {
        const route = await resolveInitialWalletRoute();
        setInitialRoute(route);
      } catch {
        setInitialRoute('Welcome');
      }
      DeviceEventEmitter.emit('wallet:unlocked');
      setIsAuthenticated(true);
    } finally {
      unlockInFlightRef.current = false;
    }
  };
  const handleRetryAuthentication = async () => {
    setIsAuthenticated(false);
    await authenticateUser();
  };
  dbg(
    'Rendering - initialRoute:',
    initialRoute,
    'isAuthenticated:',
    isAuthenticated,
  );
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <UserProvider key={`user-${userProviderResetKey}`}>
            <ProviderHealthPollerHost />
            {initialRoute === null || !isAuthenticated ? (
              <LoadingScreen onRetry={handleRetryAuthentication} />
            ) : (
              <AppContent
                key={`content-${contentResetKey}`}
                initialRoute={initialRoute}
                isAuthenticated={isAuthenticated}
                backupPromptPending={backupPromptPending}
                onBackupPromptShown={() => setBackupPromptPending(false)}
              />
            )}
          </UserProvider>
        </ThemeProvider>
        {migrationSecuring && (
          <View style={styles.migrationOverlay} pointerEvents="auto">
            <ActivityIndicator size="large" color="#ffffff" />
            <Text style={styles.migrationOverlayText}>
              Securing your access…
            </Text>
          </View>
        )}
      </SafeAreaProvider>
    </ErrorBoundary>
  );
};
const AppContent = ({
  initialRoute,
  isAuthenticated,
  backupPromptPending,
  onBackupPromptShown,
}: {
  initialRoute: string | null;
  isAuthenticated: boolean;
  backupPromptPending: boolean;
  onBackupPromptShown: () => void;
}) => {
  const {theme} = useTheme();
  const {height: windowHeight} = useWindowDimensions();
  const toastTopOffset = Math.round(windowHeight * 0.2);
  const navigationRef = useRef<NavigationContainerRef<any>>(null);
  // F15b-1 (Q2): one-time backup prompt after a migration ran. The
  // alert fires once wallet UI is up; navigation happens on press,
  // so no container-readiness race.
  useEffect(() => {
    if (!backupPromptPending) {
      return;
    }
    onBackupPromptShown();
    maybePromptPostMigrationBackup(true, () => {
      navigationRef.current?.navigate('MainTabs', {
        screen: 'Settings',
        params: {expandSection: 'backup'},
      });
    });
  }, [backupPromptPending, onBackupPromptShown]);
  const dynamicStyles = {
    navigationContainer: {
      ...styles.navigationContainer,
      backgroundColor: theme.colors.background,
    },
  };
  return (
    <WalletProvider>
        <View style={dynamicStyles.navigationContainer}>
          <NavigationContainer ref={navigationRef} linking={linking}>
            <Stack.Navigator
              initialRouteName={initialRoute || undefined}
              screenOptions={{
                headerShown: false,
                headerTitleAlign: 'left',
              }}>
              <Stack.Screen
                name="MainTabs"
                component={MainTabs}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="Welcome"
                component={ShowcaseScreen}
                options={{
                  header: WelcomeHeader,
                  title: 'Welcome',
                }}
              />
              <Stack.Screen
                name="Wallet Setup"
                component={WalletSetupScreen}
                options={{
                  headerShown: true,
                  header: WalletSetupHeader,
                  title: 'New Wallet Setup',
                }}
              />
              <Stack.Screen
                name="Devices Pairing"
                component={MobilesPairing}
                options={{
                  headerShown: true,
                  header: DevicesPairingHeader,
                  title: 'Devices Pairing',
                }}
              />
              <Stack.Screen
                name="Nostr Connect"
                component={MobileNostrPairing}
                options={{
                  headerShown: true,
                  header: NostrConnectHeader,
                  title: 'Nostr Connect',
                }}
              />
              <Stack.Screen
                name="User Preferences"
                component={UserPreferenceScreen}
                options={{
                  headerShown: false,
                  title: 'User Preferences',
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
          <IncomingShareHandler
            isAuthenticated={isAuthenticated}
            navigationRef={navigationRef}
          />
          <IncomingUrlHandler
            isAuthenticated={isAuthenticated}
            navigationRef={navigationRef}
          />
          <AppPromptHost />
          <WalletOfflineSandboxHost />
          <View style={styles.toastWrapper}>
            <Toast config={createToastConfig(theme)} topOffset={toastTopOffset} />
          </View>
        </View>
      </WalletProvider>
  );
};
const styles = StyleSheet.create({
  navigationContainer: {
    flex: 1,
    overflow: 'visible',
    // backgroundColor will be set dynamically based on theme
  },
  toastWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99999,
    elevation: 99999,
    pointerEvents: 'box-none',
  },
  migrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99998,
    elevation: 99998,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  migrationOverlayText: {
    marginTop: 16,
    color: '#ffffff',
    fontSize: 16,
  },
});
export default App;
