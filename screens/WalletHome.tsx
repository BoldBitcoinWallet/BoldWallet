import React, {useEffect, useState, useCallback, useRef, useMemo} from 'react';
import {confirmAppPrompt, showAppNotice} from '../services/appPrompt';
import {
  View,
  Text,
  NativeModules,
  Image,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AppPressable from '../components/AppPressable';
import {DISSOLVE_FADE} from '../components/DissolveFade';
import Animated, {
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';
import QRScanner from '../components/QRScanner';
import {elapsedScanSecondsSince, withElapsedScanLabel} from '../utils/scanElapsed';
import BarcodeZxingScan from 'rn-barcode-zxing-scan';
import {useNavigation, useRoute, useIsFocused, RouteProp} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AppState, DeviceEventEmitter, type EmitterSubscription} from 'react-native';
import EncryptedStorage from 'react-native-encrypted-storage';
import {armModalDismiss} from '../components/AppModal';
import SendBitcoinModal from './SendBitcoinModal';
import Toast from 'react-native-toast-message';
import TransactionList from '../components/TransactionList';
import {CommonActions} from '@react-navigation/native';
import Big from 'big.js';
import ReceiveModal from './ReceiveModal';
import SignedPSBTModal from './SignedPSBTModal';
import LegacyWalletModal from '../components/LegacyWalletModal';
import ExtensionPairingModal from '../components/ExtensionPairingModal';
import AppText from '../components/AppText';
import {
  parseIncomingUrl,
  extractBitcoinAddressFromPaymentInput,
} from '../services/incomingUrlRouter';
import {
  dbg,
  presentFiat,
  formatBitcoinDisplay,
  getCurrencySymbol,
  HapticFeedback,
  areHapticsEnabled,
  getKeyshareDisplayLabel,
  getReceivePath,
  resolveUseLegacyDerivationPaths,
  clearKeyshareMetadata,
  getKeyshareMetadata,
  getKeyshareSecureMetadata,
  generateAllOutputDescriptors,
  hasWalletKeyshareInSecureStorage,
  KEYSHARE_STORAGE_KEY,
} from '../utils';
import {chaincodeHexFromBlob, resolveChaincodeHex} from '../services/chaincodeReader';
import {discardPendingKeyshares} from '../services/keyshareHandles';
import {
  createUrDecoder,
  formatUrFragmentProgress,
  receiveUrBytesPart,
  urTypeFromPart,
} from '../utils/urBytesQr';
import {
  looksLikeSendBitcoinPipeQr,
  parseSendBitcoinPipeQr,
  shouldIgnoreNonUrDuringSendScan,
  type DecodedSendBitcoinPipe,
} from '../utils/sendQrScan';
import {resolveStoredMempoolApiBase} from '../services/mempoolApiBase';
import {ensureMempoolApiApplied} from '../services/apiConfigApply';
import {useTheme} from '../theme';
import {
  WalletService,
  validateBitcoinAddressEnhanced,
} from '../services/WalletService';
import WalletSkeleton from '../components/WalletSkeleton';
import {useUser} from '../context/UserContext';
import CurrencySelector from '../components/CurrencySelector';
import TransportModeSelector from '../components/TransportModeSelector';
import QRCodeModal from '../components/QRCodeModal';
import {createStyles} from '../components/Styles';
import {
  CacheIndicator,
  CacheTimestamp,
  CacheIndicatorHandle,
} from '../components/CacheIndicator';
import {
  HeaderPriceButton,
  HeaderProvider,
  HeaderNetwork,
} from '../components/Header';
import appConfigRepository, {
  CONFIG_KEYS,
} from '../services/repositories/AppConfigRepository';
import {isBrantaEnabled} from '../services/BrantaService';

import walletRepository from '../services/repositories/WalletRepository';
import balanceRepository from '../services/repositories/BalanceRepository';
import syncRepository from '../services/repositories/SyncRepository';
import utxoRepository from '../services/repositories/UtxoRepository';
import priceRepository from '../services/repositories/PriceRepository';
import {getExternalIndex} from '../services/HdIndexService';
import syncCoordinator, {
  type SyncStatus,
} from '../services/sync/SyncCoordinator';
import apiQueue from '../services/ApiQueue';
import mempoolClient from '../services/MempoolClient';
import {runWalletRefreshSession} from '../services/sync/walletRefreshSession';
import {
  cancelWalletIndexing,
  requestWalletIndexing,
  useIndexingStatus,
} from '../services/sync/walletIndexingSession';
import {
  cacheIndicatorHealthHint,
  getMempoolHealth,
  subscribeMempoolHealth,
} from '../services/mempoolHealth';
import {
  decideSendAfterBalanceRecheck,
  isBalanceRecheckTimeout,
  type BalanceRecheckResult,
} from '../services/sendBalanceRecheck';
import {
  isWalletOnline,
  useWalletOnline,
} from '../services/walletOnlineStore';
import {openWalletOfflineSandbox} from '../services/walletOfflineSandboxPrompt';
import {
  parsePairingCodeFromScannedData,
  computeExtensionBindResponseQr,
  descriptorsForBothNetworks,
  encodeExtensionBindQrPayload,
} from '../utils/extensionBind';
const {BBMTLibNativeModule} = NativeModules;

type RouteParams = {
  txId?: string;
  signedPsbt?: string;
  sendAddress?: string;
  sendAmountBtc?: string;
};
const WalletHome: React.FC<{navigation: any}> = ({navigation}) => {
  const route = useRoute<RouteProp<{params: RouteParams}>>();
  // Seed from persisted config so the wallet UI can render immediately
  const cachedAddress =
    appConfigRepository.get(CONFIG_KEYS.CURRENT_ADDRESS) || '';
  const hasCachedData = cachedAddress.length > 0;
  const [address, setAddress] = useState<string>(cachedAddress);
  const [loading, setLoading] = useState<boolean>(!hasCachedData);
  const [isSendModalVisible, setIsSendModalVisible] = useState<boolean>(false);
  const sendDismissRef = useRef<(() => void) | null>(null);
  const transportDismissRef = useRef<(() => void) | null>(null);
  const [isTransportModalVisible, setIsTransportModalVisible] =
    useState<boolean>(false);
  const [pendingSendParams, setPendingSendParams] = useState<{
    to: string;
    amountSats: Big;
    feeSats: Big;
    spendingHash: string;
    utxosJson?: string | null;
    utxoCount?: number;
    changeAddress?: string | null;
    brantaInitiated?: boolean;
    replacedTxId?: string | null;
    skipChangeIndexBump?: boolean;
  } | null>(null);
  const [currentDerivationPath, setCurrentDerivationPath] =
    useState<string>('');
  const [scannedAddressType, setScannedAddressType] = useState<string>(''); // Address type from scanned QR code
  const [scannedNetwork, setScannedNetwork] = useState<string>(''); // Network from scanned QR code
  const [computedFromAddress, setComputedFromAddress] = useState<string>(''); // Computed from address for send transaction
  const [btcPrice, setBtcPrice] = useState<string>('');
  const [btcRate, setBtcRate] = useState(0);
  const [balanceBTC, setBalanceBTC] = useState<string>('-');
  const [spendableBTC, setSpendableBTC] = useState<string>('-');
  const [balanceFiat, setBalanceFiat] = useState<string>('0');
  const [pendingSats, setPendingSats] = useState<number>(0);
  const [_party, setParty] = useState<string>('');
  const [isBlurred, setIsBlurred] = useState<boolean>(
    appConfigRepository.get(CONFIG_KEYS.BALANCE_HIDDEN) === 'true',
  );
  const [isReceiveModalVisible, setIsReceiveModalVisible] = useState(false);
  const indexingStatus = useIndexingStatus();
  const [receivePathInfo, setReceivePathInfo] = useState<{
    path: string;
    index: number;
    address: string;
  } | null>(null);
  const [isSignedPSBTModalVisible, setIsSignedPSBTModalVisible] =
    useState(false);
  const [signedPsbt, setSignedPsbt] = useState<string | null>(null);
  // Additional state variables needed by fetchData
  const [_pendingSent, _setPendingSent] = useState(0);
  const [isLegacyWalletModalVisible, setIsLegacyWalletModalVisible] =
    React.useState(false);
  const [_legacyAddress, setLegacyAddress] = React.useState('');
  const [_segwitAddress, setSegwitAddress] = React.useState('');
  const [addressType, setAddressType] = React.useState(
    appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || '',
  );
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const isInitializedRef = useRef(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [_error, _setError] = useState<string>('');
  const [cacheTimestamps, setCacheTimestamps] = useState<CacheTimestamp>({
    price: 0,
    balance: 0,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [apiQueueState, setApiQueueState] = useState<{
    label: string | null;
    progress?: {current: number; total: number};
  } | null>(null);
  /** Temporary sync error message shown in CacheIndicator; cleared after 4s. */
  const [syncErrorMessage, setSyncErrorMessage] = useState<string | null>(null);
  /** When true, CacheIndicator shows "Tap to retry" until next successful sync. */
  const [lastSyncFailed, setLastSyncFailed] = useState(false);
  const [healthHint, setHealthHint] = useState<string | null>(() =>
    cacheIndicatorHealthHint(getMempoolHealth()?.quality),
  );
  const walletOnline = useWalletOnline();
  /** Set when user confirms abort — hide refreshing state immediately until sync actually stops. */
  const [abortRequested, setAbortRequested] = useState(false);
  const [isCheckingBalanceForSend, setIsCheckingBalanceForSend] =
    useState(false);
  const [isCurrencySelectorVisible, setIsCurrencySelectorVisible] =
    useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState(
    appConfigRepository.get(CONFIG_KEYS.CURRENCY) || 'USD',
  );
  const [isQRScannerVisible, setIsQRScannerVisible] = useState(false);
  const [extensionResponseQrData, setExtensionResponseQrData] = useState<
    string | null
  >(null);
  const [isExtensionResponseQrVisible, setIsExtensionResponseQrVisible] =
    useState(false);
  const [isExtensionPairingModalVisible, setIsExtensionPairingModalVisible] =
    useState(false);
  const [pendingExtensionPairingCode, setPendingExtensionPairingCode] =
    useState<string | null>(null);
  const [isReceiveBusy, setIsReceiveBusy] = useState(false);
  const extensionQrModalStyles = React.useMemo(
    () => StyleSheet.create({qrPadding: {padding: 16}}),
    [],
  );
  const lastInvalidQrRef = useRef<{data: string; time: number}>({
    data: '',
    time: 0,
  });
  const extensionBindAlertShownRef = useRef(false);
  const sendUrDecoderRef = useRef<ReturnType<typeof createUrDecoder> | null>(
    null,
  );
  const isSendScanningRef = useRef(false);
  const sendScanSessionIdRef = useRef(0);
  const sendContinuousScanSubRef = useRef<EmitterSubscription | null>(null);
  const [isAndroidSendScanning, setIsAndroidSendScanning] = useState(false);
  const sendScanStartedAtRef = useRef(0);
  const [sendUrProgress, setSendUrProgress] = useState<{
    total: number;
    received: number;
    percentage: number;
  } | null>(null);

  const [initialSendAddress, setInitialSendAddress] = useState<string | null>(
    null,
  );
  const [initialSendAmountBtc, setInitialSendAmountBtc] = useState<
    string | null
  >(null);
  const [initialSendBrantaRawQr, setInitialSendBrantaRawQr] = useState<
    string | null
  >(null);
  const [scannedFromQR, setScannedFromQR] = useState(false); // Track if data came from QR scan
  const [isNostrTransportSupported, setIsNostrTransportSupported] =
    useState(true);
  const [priceData, setPriceData] = useState<{[key: string]: number}>({});
  const [_segwitCompatibleAddress, setSegwitCompatibleAddress] =
    React.useState('');
  const [initialTransactions, setInitialTransactions] = useState<any[]>([]);
  // Seed walletAddresses from DB synchronously so refreshFromDB / SyncCoordinator
  // can use them before the async HD derivation completes.
  const [walletAddresses, setWalletAddresses] = useState<string[]>(() => {
    if (!hasCachedData) return [];
    const initNet = appConfigRepository.get(CONFIG_KEYS.NETWORK) || 'mainnet';
    const initType =
      appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || 'segwit-native';
    const receive = walletRepository.getAddresses(initNet, initType, 0);
    const change = walletRepository.getAddresses(initNet, initType, 1);
    return [...receive, ...change].map(a => a.address);
  });
  const [walletAddressesReady, setWalletAddressesReady] = useState(() => {
    if (!hasCachedData) return false;
    const initNet = appConfigRepository.get(CONFIG_KEYS.NETWORK) || 'mainnet';
    const initType =
      appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || 'segwit-native';
    const hdState = walletRepository.getHdState(initNet, initType);
    return !!hdState?.restoreDone;
  });
  // Animation and visual feedback states
  const [isBalanceLoading, setIsBalanceLoading] = useState(false);
  const balanceUpdateAnimation = useSharedValue(1);
  const shimmerOpacity = useSharedValue(1.0);
  const reduceMotion = useReducedMotion();
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const previousBalanceRef = useRef<string>('0.00000000');
  // Helper function for showing error toasts
  const showErrorToast = useCallback((message: string) => {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      position: 'top',
    });
  }, []);
  // Ref to prevent multiple concurrent fetchData calls
  const isFetchInProgressRef = useRef(false);
  const [syncEngineReady, setSyncEngineReady] = useState(false);
  const walletIdentityRef = useRef('');
  // Ref to guard against concurrent re-initializations and refresh during network switch
  const isReinitInProgressRef = useRef(false);
  // Stable ref for fetchData to avoid circular dependencies
  const fetchDataRef = useRef<
    ((activeOnly?: boolean, forceTx?: boolean) => Promise<void>) | null
  >(null);
  // Ref to control TransactionList (imperative refresh)
  const transactionListRef = useRef<
    import('../components/TransactionList').TransactionListHandle | null
  >(null);
  // Navigation hook for detecting screen changes
  const nav = useNavigation();
  const homeFocused = useIsFocused();
  const homeFocusedRef = useRef(homeFocused);
  useEffect(() => {
    homeFocusedRef.current = homeFocused;
  }, [homeFocused]);
  // Use UserContext for unified user/network/address state
  const {
    activeNetwork,
    activeAddressType: userAddressType,
    activeAddress: userActiveAddress,
    activeApiProvider: apiBase,
    activeNetwork: network,
    legacyMainnetAddress: uxLegacyMainnet,
    segwitNativeMainnetAddress: uxSegwitMainnet,
    segwitCompatibleMainnetAddress: uxSegwitCompMainnet,
    legacyTestnetAddress: uxLegacyTestnet,
    segwitNativeTestnetAddress: uxSegwitTestnet,
    segwitCompatibleTestnetAddress: uxSegwitCompTestnet,
    showSats,
    setShowSats: setShowSatsGlobal,
    balanceFormattingEnabled,
    showMempoolPlayground,
    showUtxosTab,
    showAddressesTab,
    showPsbtTab,
    showWalletTab,
    refresh: refreshUserContext,
  } = useUser();
  const proceedWithExtensionBind = useCallback(async (pairingCode: string) => {
    try {
      const keyshare = await getKeyshareMetadata();
      if (!keyshare) {
        extensionBindAlertShownRef.current = false;
        showAppNotice('Error', 'Keyshare not found.');
        return;
      }
      const pubKey = keyshare.pub_key || '';
      if (!pubKey) {
        extensionBindAlertShownRef.current = false;
        showAppNotice('Error', 'Keyshare info is not available.');
        return;
      }
      // Spec v2: bind ciphertext is pubkey-only. One response QR carries
      // Mainnet and Testnet4 descriptors so Chrome can switch without another scan.
      const qrDataBase64 = await computeExtensionBindResponseQr(
        pairingCode,
        pubKey,
      );
      const chainCode = await resolveChaincodeHex();
      const sets = await descriptorsForBothNetworks(network, async chain => {
        const descriptors = await generateAllOutputDescriptors(
          BBMTLibNativeModule,
          pubKey,
          chainCode,
          chain,
          keyshare,
          addressType || userAddressType || 'segwit-native',
        );
        return {
          legacy: descriptors.legacy,
          segwitNative: descriptors.segwitNative,
          segwitCompatible: descriptors.segwitCompatible,
        };
      });
      if (
        !sets.active.legacy &&
        !sets.active.segwitNative &&
        !sets.active.segwitCompatible
      ) {
        extensionBindAlertShownRef.current = false;
        showAppNotice(
          'Error',
          'Watch-only descriptors are not available for extension binding.',
        );
        return;
      }
      const qrPayload = encodeExtensionBindQrPayload(
        qrDataBase64,
        sets.active,
        sets.other,
      );
      setExtensionResponseQrData(qrPayload);
      setIsExtensionResponseQrVisible(true);
    } catch (e) {
      dbg('Extension bind from scan failed:', e);
      extensionBindAlertShownRef.current = false;
      showAppNotice('Error', 'Failed to generate response QR.');
    }
  }, [addressType, network, userAddressType]);
  // Always read from app config (not `apiBase || …`) so testnet never sticks to a stale mainnet URL.
  const resolvedWalletApi = resolveStoredMempoolApiBase(network);
  // Keep local state in sync with UserContext
  useEffect(() => {
    if (userAddressType) {
      dbg(`[WalletHome] Syncing addressType from UserContext:`, {
        timestamp: Date.now(),
        userAddressType,
        currentAddressType: addressType,
        willUpdate: userAddressType !== addressType,
      });
      setAddressType(userAddressType);
    }
  }, [userAddressType, addressType]);
  useEffect(() => {
    if (userActiveAddress) {
      dbg(`[WalletHome] Syncing address from UserContext:`, {
        timestamp: Date.now(),
        userActiveAddress: userActiveAddress
          ? `${userActiveAddress.substring(
              0,
              8,
            )}...${userActiveAddress.substring(userActiveAddress.length - 8)}`
          : 'EMPTY',
        currentAddress: address
          ? `${address.substring(0, 8)}...${address.substring(
              address.length - 8,
            )}`
          : 'EMPTY',
        willUpdate: userActiveAddress !== address,
        stackTrace: new Error().stack?.split('\n').slice(1, 4).join(' -> '),
      });
      setAddress(userActiveAddress);
    }
  }, [userActiveAddress, address]);
  useEffect(() => {
    if (activeNetwork === 'mainnet') {
      if (uxLegacyMainnet) setLegacyAddress(uxLegacyMainnet);
      if (uxSegwitMainnet) setSegwitAddress(uxSegwitMainnet);
      if (uxSegwitCompMainnet) setSegwitCompatibleAddress(uxSegwitCompMainnet);
    } else {
      if (uxLegacyTestnet) setLegacyAddress(uxLegacyTestnet);
      if (uxSegwitTestnet) setSegwitAddress(uxSegwitTestnet);
      if (uxSegwitCompTestnet) setSegwitCompatibleAddress(uxSegwitCompTestnet);
    }
  }, [
    activeNetwork,
    uxLegacyMainnet,
    uxSegwitMainnet,
    uxSegwitCompMainnet,
    uxLegacyTestnet,
    uxSegwitTestnet,
    uxSegwitCompTestnet,
  ]);
  useEffect(() => {
    const unsub = apiQueue.subscribe(state => {
      setApiQueueState(
        state?.label != null
          ? {
              label: state.label,
              progress: state.progress,
            }
          : null,
      );
    });
    return unsub;
  }, []);
  useEffect(() => {
    return subscribeMempoolHealth(state => {
      setHealthHint(cacheIndicatorHealthHint(state.quality));
    });
  }, []);
  // DB → UI: read balance and price from SQLite and update React state.
  // This is the single source of truth for what the UI displays.
  // Called after init, after API syncs, and after SyncCoordinator cycles.
  const refreshFromDB = useCallback(() => {
    const currency = appConfigRepository.get(CONFIG_KEYS.CURRENCY) || 'USD';
    const effectiveType = addressType || userAddressType || 'segwit-native';

    const addrs =
      walletAddresses.length > 0 ? walletAddresses : address ? [address] : [];

    const aggKey = `aggregate_${network}_${effectiveType}`;
    const agg = balanceRepository.getBalance(aggKey, network);

    // Sum ALL per-address rows for this network (avoids stale subset when walletAddresses
    // lists 37 discovery addresses but only 10 were refreshed in the last API sync).
    const storedBalances =
      addrs.length > 0
        ? balanceRepository.getBalancesForAddresses(addrs, network)
        : balanceRepository.getBalancesForNetwork(network);
    let totalConfirmed = 0;
    let totalPending = 0;
    let newestFetch = 0;
    for (const stored of storedBalances) {
      totalConfirmed += stored.balanceSats;
      totalPending += stored.pendingSats;
      if (stored.fetchedAt > newestFetch) newestFetch = stored.fetchedAt;
    }

    const effectiveFromParts = Math.max(0, totalConfirmed + totalPending);

    let displaySats = effectiveFromParts;
    let pendingForChip = totalPending;

    // Prefer aggregate when getWalletBalanceAggregate just synced (stamped in sync_metadata).
    // aggregate.balanceSats is the net total (0 after spending entire balance).
    const aggFresh = syncRepository.isFresh('balance', aggKey, 5 * 60 * 1000);
    if (agg && aggFresh) {
      displaySats = Math.max(0, agg.balanceSats);
      pendingForChip = agg.pendingSats;
    } else if (agg && agg.fetchedAt >= newestFetch) {
      displaySats = Math.max(0, agg.balanceSats);
      pendingForChip = agg.pendingSats;
    } else if (agg && effectiveFromParts > agg.balanceSats + 1) {
      // Per-address rows still show confirmed-only totals; aggregate already netted mempool.
      displaySats = Math.max(0, agg.balanceSats);
      pendingForChip = agg.pendingSats;
    }

    const spendableSats =
      addrs.length > 0
        ? utxoRepository.getSpendableSatsForAddresses(addrs, network)
        : 0;
    const spendableForSend = displaySats === 0 ? 0 : spendableSats;

    const btc = (displaySats / 1e8).toFixed(8);
    const balStr = displaySats > 0 ? btc : newestFetch > 0 ? '0.00000000' : '-';
    if (
      balStr !== previousBalanceRef.current &&
      previousBalanceRef.current !== '0.00000000'
    ) {
      balanceUpdateAnimation.value = 0;
      balanceUpdateAnimation.value = withTiming(1, {duration: 300});
      HapticFeedback.light();
    }
    previousBalanceRef.current = balStr;
    setBalanceBTC(balStr);
    setSpendableBTC(
      spendableForSend > 0 ? (spendableForSend / 1e8).toFixed(8) : balStr,
    );
    setPendingSats(Math.abs(pendingForChip) >= 1 ? pendingForChip : 0);

    // Price from DB
    const dbPrice = priceRepository.getCachedPrice(currency);
    if (dbPrice && dbPrice.rate > 0) {
      setPriceData(dbPrice.rates);
      setBtcPrice(dbPrice.rate.toString());
      setBtcRate(dbPrice.rate);
      const fiat = (displaySats / 1e8) * dbPrice.rate;
      setBalanceFiat(Math.max(0, fiat).toFixed(2));
      setCacheTimestamps({price: dbPrice.timestamp, balance: newestFetch});
    }

    setBalanceError(null);
    dbg('[BALANCE] refreshFromDB:', {
      addresses: addrs.length,
      totalConfirmed,
      totalPending,
      effectiveFromParts,
      aggFresh,
      aggBalanceSats: agg?.balanceSats ?? null,
      displaySats,
      spendableSats,
      spendableForSend,
      btcDisplay: balStr,
      priceRate: dbPrice?.rate ?? 0,
    });
  }, [
    network,
    addressType,
    userAddressType,
    walletAddresses,
    address,
    balanceUpdateAnimation,
  ]);
  const refreshFromDBRef = useRef(refreshFromDB);
  useEffect(() => {
    refreshFromDBRef.current = refreshFromDB;
  }, [refreshFromDB]);

  // API → DB → UI: trigger API calls that write to DB, then refresh UI from DB.
  // Even if APIs fail, refreshFromDB still runs and shows whatever is in the DB.
  const fetchData = useCallback(
    async (activeOnly: boolean = true, forceTx: boolean = false) => {
      if (!isWalletOnline()) {
        refreshFromDBRef.current();
        setSyncEngineReady(true);
        return;
      }
      if (!isInitializedRef.current) {
        dbg('[BALANCE] fetchData: SKIPPED — not initialized');
        return;
      }
      if (isFetchInProgressRef.current || isReinitInProgressRef.current) {
        dbg(
          '[BALANCE] fetchData: SKIPPED —',
          isFetchInProgressRef.current
            ? 'fetch in progress'
            : 'reinit in progress',
        );
        return;
      }
      isFetchInProgressRef.current = true;
      setIsRefreshing(true);
      setIsBalanceLoading(true);

      const baseApi = resolveStoredMempoolApiBase(network);
      if (!baseApi || !network) {
        refreshFromDBRef.current();
        isFetchInProgressRef.current = false;
        setLoading(false);
        setIsRefreshing(false);
        setIsBalanceLoading(false);
        setSyncEngineReady(true);
        return;
      }

      const cleanBaseApi = baseApi.replace(/\/+$/, '').replace(/\/api\/?$/, '');
      const apiUrl = `${cleanBaseApi}/api`;
      await ensureMempoolApiApplied(network, apiUrl);

      const effectiveAddressType =
        addressType || userAddressType || 'segwit-native';

      try {
        await runWalletRefreshSession({
          network,
          addressType: effectiveAddressType,
          apiBase: baseApi,
          btcRate,
          pendingSent: _pendingSent,
          activeOnly,
          includeTx: true,
          forceTx,
        });
        setLastSyncFailed(false);
      } catch (error) {
        dbg('[BALANCE] fetchData: API sync error (will read from DB):', error);
        const isTimeout =
          (error as Error)?.name === 'AbortError' ||
          /timeout|aborted/i.test((error as Error)?.message ?? '');
        const message = isTimeout
          ? 'Request timed out — cached data'
          : 'Sync failed — showing cached data';
        setSyncErrorMessage(message);
        setLastSyncFailed(true);
        Toast.show({
          type: 'info',
          text1: 'Sync failed — showing cached data',
          text2: 'Tap the bar to retry.',
          position: 'top',
        });
      }

      refreshFromDBRef.current();
      transactionListRef.current?.reloadFromCache?.();

      try {
        const addrType = addressType || userAddressType || 'segwit-native';
        const freshAddrs =
          await WalletService.getInstance().getHdAddressesWithPaths(
            network,
            addrType,
          );
        const freshList = freshAddrs.map(a => a.address);
        setWalletAddresses(prev => {
          const same =
            prev.length === freshList.length &&
            prev.every((a, i) => a === freshList[i]);
          return same ? prev : freshList;
        });
        setWalletAddressesReady(true);
      } catch {
        // Non-critical
      }

      setLoading(false);
      setIsBalanceLoading(false);
      setIsRefreshing(false);
      isFetchInProgressRef.current = false;
      setSyncEngineReady(true);
      dbg('=== Data fetch completed');
    },
    [network, btcRate, _pendingSent, addressType, userAddressType],
  );

  // Clear temporary sync error message after 4s so bar returns to normal
  useEffect(() => {
    if (!syncErrorMessage) return;
    const t = setTimeout(() => setSyncErrorMessage(null), 4000);
    return () => clearTimeout(t);
  }, [syncErrorMessage]);

  // Reset abortRequested once sync has actually stopped so next refresh works normally
  useEffect(() => {
    if (
      !isRefreshing &&
      !syncStatus &&
      (indexingStatus.phase === 'idle' || indexingStatus.phase === 'failed')
    ) {
      setAbortRequested(false);
    }
  }, [isRefreshing, syncStatus, indexingStatus.phase]);

  // Load HD addresses for multi-address transaction list.
  // If discovery has never been run for this (network, addressType), request it
  // via the shared indexing session (progress on CacheIndicator).
  // walletAddressesReady is set to true once derivation has settled so TransactionList
  // is never given a partial address list.
  useEffect(() => {
    if (!isInitialized || !network || !(addressType || userAddressType)) return;
    const effectiveType = addressType || userAddressType || 'segwit-native';
    const restoreDone =
      walletRepository.getHdState(network, effectiveType)?.restoreDone === true;
    // Only blank out the address list when we need full HD discovery.
    // When restoreDone is true the derive resolves from cache in <5 ms and
    // the DB-seeded addresses are already valid — flipping to false would
    // cause TransactionList to wipe its cached rows for no reason.
    if (!restoreDone) {
      setWalletAddressesReady(false);
    }
    let cancelled = false;
    const load = async () => {
      try {
        const ws = WalletService.getInstance();
        if (!restoreDone) {
          dbg(
            '[WalletHome] HD restore not done for',
            network,
            effectiveType,
            '- requesting indexing session',
          );
          const apiUrl = resolveStoredMempoolApiBase(network);
          await requestWalletIndexing({
            network,
            addressType: effectiveType,
            apiBase: apiUrl,
            btcRate,
          });
        }
        if (cancelled) return;
        const arr = await ws.getHdAddressesWithPaths(network, effectiveType);
        if (cancelled) return;
        setWalletAddresses(arr.map(a => a.address));
        setWalletAddressesReady(true);
        // B1: restart change-index safety net — log-only, never blocks UI.
        if (walletRepository.getHdState(network, effectiveType)?.restoreDone) {
          ws
            .reconcileChangeIndexAfterRestart(network, effectiveType)
            .then(r => {
              if (r.bumped) {
                dbg('[WalletHome] change index reconciled after restart', r);
              }
            })
            .catch(err =>
              dbg('[WalletHome] change index reconcile failed (non-fatal)', err),
            );
        }
      } catch (e) {
        dbg('[WalletHome] Address list load error', e);
        if (!cancelled) {
          setWalletAddresses([]);
          setWalletAddressesReady(true);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isInitialized, network, addressType, userAddressType, btcRate]);

  // After a background indexing session finishes, reload the HD address list.
  const prevIndexingPhaseRef = useRef(indexingStatus.phase);
  useEffect(() => {
    const prev = prevIndexingPhaseRef.current;
    prevIndexingPhaseRef.current = indexingStatus.phase;
    if (
      prev === 'idle' ||
      indexingStatus.phase !== 'idle' ||
      !isInitialized ||
      !network
    ) {
      return;
    }
    const effectiveType = addressType || userAddressType || 'segwit-native';
    if (walletRepository.getHdState(network, effectiveType)?.restoreDone !== true) {
      return;
    }
    let cancelled = false;
    WalletService.getInstance()
      .getHdAddressesWithPaths(network, effectiveType)
      .then(arr => {
        if (cancelled) return;
        setWalletAddresses(arr.map(a => a.address));
        setWalletAddressesReady(true);
        transactionListRef.current?.reloadFromCache?.();
        refreshFromDBRef.current?.();
      })
      .catch(err => dbg('[WalletHome] post-index address reload failed', err));
    return () => {
      cancelled = true;
    };
  }, [
    indexingStatus.phase,
    isInitialized,
    network,
    addressType,
    userAddressType,
  ]);

  // Update the ref whenever fetchData changes
  useEffect(() => {
    fetchDataRef.current = fetchData;
  }, [fetchData]);
  // Function to check balance specifically for send button
  const checkBalanceForSend =
    useCallback(async (): Promise<BalanceRecheckResult> => {
      try {
        dbg('checkBalanceForSend: Starting balance check...');
        const addr =
          userActiveAddress ||
          address ||
          appConfigRepository.get(CONFIG_KEYS.CURRENT_ADDRESS);
        const baseApi = resolveStoredMempoolApiBase(network);
        if (!addr || !baseApi) {
          dbg('checkBalanceForSend: Missing wallet address or baseApi');
          return {ok: false};
        }
        // Set up API URL
        const cleanBaseApi = baseApi.replace(/\/+$/, '').replace(/\/api\/?$/, '');
        const apiUrl = `${cleanBaseApi}/api`;
        // Ensure native module has correct settings
        await ensureMempoolApiApplied(network, apiUrl);
        // Set up timeout (5 seconds)
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new Error('Balance check timed out'));
          }, 5000);
        });
        // Fetch aggregate balance (all HD addresses)
        const effectiveAddressType =
          addressType || userAddressType || 'segwit-native';
        const balancePromise =
          WalletService.getInstance().getWalletBalanceAggregate(
            network,
            effectiveAddressType,
            btcRate,
            _pendingSent,
            true,
          );
        const balanceResult = await Promise.race([
          balancePromise,
          timeoutPromise,
        ]);
        // API wrote to DB — refresh UI from DB
        refreshFromDBRef.current();
        if (
          balanceResult &&
          typeof balanceResult === 'object' &&
          'btc' in balanceResult
        ) {
          const newBalance = parseFloat((balanceResult as any).btc || '0');
          dbg('checkBalanceForSend: Balance fetched:', newBalance);
          return {ok: true, btc: newBalance};
        }
        return {ok: false};
      } catch (error: unknown) {
        dbg('checkBalanceForSend: Error checking balance:', error);
        return {ok: false};
      }
    }, [
      userActiveAddress,
      address,
      network,
      btcRate,
      _pendingSent,
      addressType,
      userAddressType,
    ]);
  // Comprehensive re-initialization function
  const reinitializeWallet = useCallback(
    async (forceReinit: boolean = false) => {
      // Prevent multiple simultaneous re-initializations
      if (isReinitInProgressRef.current) {
        dbg(
          'reinitializeWallet: Re-initialization already in progress, skipping',
          {
            network,
            apiBase,
          },
        );
        return;
      }
      if (forceReinit) {
        dbg(
          '=== reinitializeWallet: Starting full re-initialization (forceReinit = true)',
          {
            network,
            apiBase,
          },
        );
        isReinitInProgressRef.current = true;
        setLoading(true);
      }
      try {
        const ks = await getKeyshareMetadata();
        if (!ks) {
          dbg('WalletHome: No keyshare found during re-initialization');
          setLoading(false);
          isInitializedRef.current = true;
          setIsInitialized(true);
          return;
        }
        let reinitChain = String(ks.chain_code_hex || '').trim().toLowerCase();
        if (!reinitChain) {
          try {
            // F15b-1: native-projected secure fields, never the raw blob.
            const secure = await getKeyshareSecureMetadata();
            reinitChain = chaincodeHexFromBlob(secure);
          } catch {
            reinitChain = '';
          }
        }
        // Reset address slots so stale receive addresses are not shown while
        // the new ones are being derived.  Do NOT clear balance/price — show
        // the last-known DB value instead so the user never sees 0 on unlock.
        setAddress('');
        setLegacyAddress('');
        setSegwitAddress('');
        setSegwitCompatibleAddress('');

        // DB → UI: preload balance/price from SQLite immediately (no async work).
        // Prevents balance flashing '-' / 0 on lock-unlock.
        refreshFromDBRef.current();

        // Do NOT clear persistent cache here; we need it for offline startup
        // Only ensure service is initialized to read existing caches
        // Initialize WalletService
        const walletService = WalletService.getInstance();
        await walletService.initialize();
        const currentAddressType =
          appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || 'segwit-native';
        const useLegacyPath = resolveUseLegacyDerivationPaths(ks);
        const externalIndex = await getExternalIndex(
          network,
          currentAddressType,
        );
        const path = getReceivePath(
          network,
          currentAddressType,
          useLegacyPath,
          externalIndex,
        );
        // Always derive btcPub fresh to ensure it's current (HD: at current external index)
        const btcPub = await BBMTLibNativeModule.derivePubkey(
          ks.pub_key,
          reinitChain,
          path,
        );
        dbg('btcPub derived during re-initialization');
        // Get current network from NetworkContext
        const net =
          network || appConfigRepository.get(CONFIG_KEYS.NETWORK) || 'mainnet';
        dbg('Re-initializing for network:', net);
        // Get current address type
        const addrType =
          appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || 'segwit-native';
        setAddressType(addrType);
        // Set up network parameters
        const netParams = await BBMTLibNativeModule.setBtcNetwork(net);
        const actualNet = netParams.split('@')[0];
        // Generate all address types for the current network
        const [legacyAddr, segwitAddr, segwitCompAddr] = await Promise.all([
          BBMTLibNativeModule.btcAddress(btcPub, actualNet, 'legacy'),
          BBMTLibNativeModule.btcAddress(btcPub, actualNet, 'segwit-native'),
          BBMTLibNativeModule.btcAddress(
            btcPub,
            actualNet,
            'segwit-compatible',
          ),
        ]);
        // Store all addresses
        appConfigRepository.set('legacyAddress', legacyAddr);
        appConfigRepository.set('segwitAddress', segwitAddr);
        appConfigRepository.set('segwitCompatibleAddress', segwitCompAddr);
        setLegacyAddress(legacyAddr);
        setSegwitAddress(segwitAddr);
        setSegwitCompatibleAddress(segwitCompAddr);
        // Keyshare role label (same rule for local and Nostr wallets)
        setParty(getKeyshareDisplayLabel(ks));
        // Generate and store current address
        const btcAddress = await BBMTLibNativeModule.btcAddress(
          btcPub,
          actualNet,
          addrType,
        );
        dbg(`[WalletHome] reinitializeWallet - Setting address:`, {
          timestamp: Date.now(),
          address: btcAddress
            ? `${btcAddress.substring(0, 8)}...${btcAddress.substring(
                btcAddress.length - 8,
              )}`
            : 'EMPTY',
          network: actualNet,
          addressType: addrType,
          previousAddress: address
            ? `${address.substring(0, 8)}...${address.substring(
                address.length - 8,
              )}`
            : 'EMPTY',
        });
        appConfigRepository.set(CONFIG_KEYS.CURRENT_ADDRESS, btcAddress);
        setAddress(btcAddress);
        walletIdentityRef.current = `${actualNet}|${addrType}|${ks.pub_key}`;
        // Preload transactions from cache (wallet-level for HD, single-addr fallback)
        try {
          const cachedTxs =
            await WalletService.getInstance().transactionsFromCacheForWallet(
              actualNet,
              addrType,
            );
          setInitialTransactions(Array.isArray(cachedTxs) ? cachedTxs : []);
        } catch {
          try {
            const fallback =
              await WalletService.getInstance().transactionsFromCache(
                btcAddress,
              );
            setInitialTransactions(Array.isArray(fallback) ? fallback : []);
          } catch {}
        }
        // Set up API URL from NetworkContext
        const api = resolveStoredMempoolApiBase(network);
        if (api) {
          await ensureMempoolApiApplied(actualNet, api);
          dbg('API set for network:', actualNet, 'API:', api);
        }
        // DB → UI: read balance/price from SQLite
        refreshFromDBRef.current();
      } finally {
        setLoading(false);
        isReinitInProgressRef.current = false;
      }
      // Fetch live balance/price now that the reinit guard has been cleared.
      // Without this, reinitializeWallet only shows cached data and never
      // triggers a network refresh, so returning from settings after a
      // "clear cache" always shows 0 BTC until the user pulls to refresh.
      await fetchDataRef.current?.();
    },
    [network, apiBase, address],
  );
  useEffect(() => {
    const onKeyshareReady = () => {
      if (!isInitializedRef.current) {
        dbg(
          '[WalletHome] wallet:keyshare-ready — init effect will load wallet',
        );
        return;
      }
      dbg('[WalletHome] wallet:keyshare-ready — reinitializing wallet');
      reinitializeWallet(true).catch(e => {
        dbg('[WalletHome] reinitializeWallet after keyshare-ready failed', e);
      });
    };
    const sub = DeviceEventEmitter.addListener(
      'wallet:keyshare-ready',
      onKeyshareReady,
    );
    return () => sub.remove();
  }, [reinitializeWallet]);
  // Listen for navigation state changes to detect returning from settings.
  // Guarded by isInitializedRef so the very first focus (mount) is a no-op —
  // the init effect handles initial boot.  Subsequent focuses (e.g. returning
  // from Settings) run reinitializeWallet which re-derives addresses & fetches
  // live data.
  useEffect(() => {
    const unsubscribe = nav.addListener('focus', async () => {
      if (!isInitializedRef.current) {
        dbg('[WalletHome] Focus - skipping, init effect in progress');
        return;
      }
      if (!network) {
        return;
      }
      dbg('[WalletHome] === Navigation focus', {
        timestamp: Date.now(),
        network,
        apiBase: resolveStoredMempoolApiBase(network),
      });
      const ks = await getKeyshareMetadata();
      const type = addressType || userAddressType || 'segwit-native';
      const identity = `${network}|${type}|${ks?.pub_key ?? ''}`;
      if (walletIdentityRef.current === identity) {
        fetchDataRef.current?.();
        return;
      }
      walletIdentityRef.current = identity;
      await reinitializeWallet(true);
    });
    return unsubscribe;
  }, [nav, network, apiBase, reinitializeWallet, addressType, userAddressType]);
  // Listen for app state changes — just refresh balance/price on resume.
  // Address derivation is unnecessary here (nothing changes while backgrounded).
  // SyncCoordinator has its own AppState listener for background sync.
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active' && isInitializedRef.current && network) {
        dbg('[WalletHome] === App resumed, scheduling fetchData');
        fetchDataRef.current?.();
      }
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => {
      subscription?.remove();
    };
  }, [network, apiBase]);
  // No periodic check needed - NetworkContext is the single source of truth
  const cacheIndicatorRef = useRef<CacheIndicatorHandle>(null);
  const runOrPromptOnline = useCallback((action: () => void) => {
    if (isWalletOnline()) {
      action();
      return;
    }
    openWalletOfflineSandbox({
      message:
        'Your wallet is set to the offline sandbox. This action needs the Internet. Cached balances and history stay available while offline.',
      onGoOnline: action,
    });
  }, []);
  const {theme, isLight} = useTheme();
  const isDarkMode = !(isLight ?? theme.colors.background === '#ffffff');
  const styles = {
    ...createStyles(theme),
    sendButtonDisabled: {
      opacity: 0.6,
    } as const,
    ...StyleSheet.create({
      shimmerBTC: {
        height: 38,
        width: '60%',
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.25)',
        alignSelf: 'center',
      },
      shimmerFiat: {
        height: 22,
        width: '38%',
        borderRadius: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignSelf: 'center',
      },
      pendingChip: {
        alignSelf: 'center',
        maxWidth: '100%',
        flexShrink: 1,
        marginTop: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
        backgroundColor: theme.colors.warning + '22',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.warning + '55',
      },
      pendingChipText: {
        fontSize: 13,
        fontFamily: theme.fontFamilies?.medium,
        color: theme.colors.warningLight,
        letterSpacing: 0.15,
        includeFontPadding: false,
        textAlign: 'center',
        maxWidth: '100%',
      },
      balanceAmountText: {
        width: '100%',
        textAlign: 'center',
      },
    }),
    balanceContainer: {
      ...createStyles(theme).balanceContainer,
      backgroundColor: isDarkMode
        ? theme.colors.blackOverlay30 // Darker background in dark mode
        : theme.colors.whiteOverlay08, // Original light mode background
      borderColor: isDarkMode
        ? theme.colors.whiteOverlay25 // Match eye and sats button border color in dark mode
        : theme.colors.whiteOverlay15, // Original light mode border
    },
    balanceBTC: {
      ...createStyles(theme).balanceBTC,
      width: '100%' as const,
    },
    balanceFiat: {
      ...createStyles(theme).balanceFiat,
      width: '100%' as const,
    },
    balanceContentContainer: {
      ...createStyles(theme).balanceContentContainer,
      alignItems: 'stretch' as const,
      alignSelf: 'stretch' as const,
    },
    balanceEyeIcon: {
      ...createStyles(theme).balanceEyeIcon,
      width: 48,
      height: 48,
      minWidth: 48,
      minHeight: 48,
    },
    balanceUnitToggle: {
      ...createStyles(theme).balanceUnitToggle,
      width: 48,
      height: 48,
      minWidth: 48,
      minHeight: 48,
    },
  };
  const headerLeft = React.useCallback(
    () => (
      <HeaderPriceButton
        btcPrice={btcPrice}
        selectedCurrency={selectedCurrency}
        onCurrencyPress={() => setIsCurrencySelectorVisible(true)}
      />
    ),
    [btcPrice, selectedCurrency],
  );
  const headerTitle = React.useCallback(
    () => (
      <HeaderProvider
        apiBase={resolvedWalletApi}
        network={network}
        connectionStatus
      />
    ),
    [resolvedWalletApi, network],
  );
  const headerRight = React.useCallback(
    () => (
      <HeaderNetwork
        network={network}
        onPress={() =>
          navigation.navigate('Settings', {expandSection: 'advanced'})
        }
      />
    ),
    [network, navigation],
  );
  useEffect(() => {
    navigation.setOptions({
      headerLeft,
      headerTitle,
      headerRight,
      headerTitleAlign: 'center',
      headerStyle: {
        backgroundColor: theme.colors.background,
      },
      headerTitleContainerStyle: {
        flex: 1,
        minWidth: 0,
        marginHorizontal: 0,
      },
    });
  }, [
    navigation,
    headerLeft,
    headerTitle,
    headerRight,
    theme.colors.background,
  ]);
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to your camera for QR Scanning',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        dbg(err);
        return false;
      }
    } else {
      return true;
    }
  };
  useEffect(() => {
    const checkPermission = async () => {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        showAppNotice(
          'Camera Permission Denied',
          'You need to grant camera permissions to use this feature.',
        );
      }
    };
    checkPermission();
  }, []);
  // addressType, selectedCurrency, isBlurred are seeded from appConfigRepository
  // in their useState initializers — no effect needed.
  // After LAN/Nostr broadcast we land here with txId — refresh list only (no blocking alert).
  useEffect(() => {
    const txId = route.params?.txId;
    if (!txId || !network) {
      return;
    }
    transactionListRef.current?.refresh?.();
    navigation.setParams({txId: undefined});
  }, [route.params?.txId, network, navigation]);
  // Check for signedPsbt in route params and show modal
  useEffect(() => {
    const signedPsbtParam = route.params?.signedPsbt;
    if (signedPsbtParam) {
      setSignedPsbt(signedPsbtParam);
      setIsSignedPSBTModalVisible(true);
      // Clear the param to prevent showing again
      navigation.setParams({signedPsbt: undefined});
    }
  }, [route.params?.signedPsbt, navigation]);
  useEffect(() => {
    const sendAddress = route.params?.sendAddress;
    if (!sendAddress) {
      return;
    }
    setInitialSendAddress(sendAddress);
    setInitialSendAmountBtc(route.params?.sendAmountBtc ?? null);
    setIsSendModalVisible(true);
    navigation.setParams({sendAddress: undefined, sendAmountBtc: undefined});
  }, [route.params?.sendAddress, route.params?.sendAmountBtc, navigation]);
  const handleTransactionUpdate = useCallback(
    async (pendingTxs: any[], pending: number) => {
      _setPendingSent(pending);
      dbg('handleTransactionUpdate: Pending transactions:', pendingTxs);
      return Promise.resolve();
    },
    [],
  );
  const handleCurrencySelect = async (currency: {code: string}) => {
    setSelectedCurrency(currency.code);
    appConfigRepository.set(CONFIG_KEYS.CURRENCY, currency.code);
    refreshFromDBRef.current();
  };
  // Add effect to initialize app
  useEffect(() => {
    const init = async () => {
      if (isInitialized) {
        return;
      }
      try {
        // Seed balance + price from DB before the async native init chain.
        // State initializers already seeded address/addressType/walletAddresses
        // from appConfigRepository + walletRepository, so refreshFromDB will
        // find the right per-address balance rows immediately.
        dbg('[BALANCE] init: pre-skeleton DB seed via refreshFromDB');
        refreshFromDBRef.current();

        if (!hasCachedData) {
          setLoading(true);
        }
        await refreshUserContext();
        const hasBlob = await hasWalletKeyshareInSecureStorage();
        if (!hasBlob) {
          dbg(
            'WalletHome: No keyshare blob in secure storage — redirecting to Welcome',
          );
          try {
            await clearKeyshareMetadata();
          } catch (e) {
            dbg('WalletHome: clear orphan metadata failed', e);
          }
          setLoading(false);
          isInitializedRef.current = true;
          setIsInitialized(true);
          navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
          return;
        }
        const ks = await getKeyshareMetadata();
        let blob: any = null;
        try {
          // F15b-1: native-projected secure fields, never the raw blob.
          blob = await getKeyshareSecureMetadata();
        } catch {
          blob = null;
        }
        const chainCode =
          chaincodeHexFromBlob(blob) ||
          String(ks?.chain_code_hex || '').trim().toLowerCase();
        if (!ks?.pub_key || !chainCode) {
          dbg(
            'WalletHome: unfinished keyshare (reload before confirm) — clearing blob',
          );
          try {
            await EncryptedStorage.removeItem(KEYSHARE_STORAGE_KEY);
            await clearKeyshareMetadata();
            // F15b-1 (A10): wipe any Go-staged keyshare behind a dropped handle.
            await discardPendingKeyshares();
          } catch (e) {
            dbg('WalletHome: clear unfinished keyshare failed', e);
          }
          setLoading(false);
          isInitializedRef.current = true;
          setIsInitialized(true);
          navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
          return;
        }
        // Initialize WalletService only after confirming we have a keyshare
        const walletService = WalletService.getInstance();
        await walletService.initialize();
        const currentAddressType =
          appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE) || 'segwit-native';
        const useLegacyPath = resolveUseLegacyDerivationPaths(ks);
        const externalIndex = await getExternalIndex(
          network,
          currentAddressType,
        );
        const path = getReceivePath(
          network,
          currentAddressType,
          useLegacyPath,
          externalIndex,
        );
        const btcPub = await BBMTLibNativeModule.derivePubkey(
          ks.pub_key,
          chainCode,
          path,
        );
        dbg('btcPub derived for address generation');
        // Set default network if not set
        let net = appConfigRepository.get(CONFIG_KEYS.NETWORK);
        if (!net) {
          net = 'mainnet';
          appConfigRepository.set(CONFIG_KEYS.NETWORK, net);
          dbg('WalletHome: Setting default network to mainnet');
        }
        // Set default address type if not set
        let addrType = appConfigRepository.get(CONFIG_KEYS.ADDRESS_TYPE);
        if (!addrType) {
          addrType = 'segwit-native';
          appConfigRepository.set(CONFIG_KEYS.ADDRESS_TYPE, addrType);
          dbg('WalletHome: Setting default address type to segwit-native');
        }
        // Paint the saved price immediately. The live quote is fetched in
        // parallel by SyncCoordinator, then every 2 minutes while the app is
        // open. Calling getBitcoinPrice() here would block boot.
        let currency = appConfigRepository.get(CONFIG_KEYS.CURRENCY);
        const priceResponse = await walletService.getCachePrice();
        if (!currency) {
          const availableCurrencies = Object.keys(priceResponse.rates);
          currency = availableCurrencies.includes('USD')
            ? 'USD'
            : availableCurrencies[0] || 'USD';
          appConfigRepository.set(CONFIG_KEYS.CURRENCY, currency);
          dbg('WalletHome: Setting default currency to', currency);
        } else {
          dbg('WalletHome: Using saved currency', currency);
        }
        const netParams = await BBMTLibNativeModule.setBtcNetwork(net);
        const networkKey = netParams.split('@')[0] ?? net ?? 'mainnet';
        net = networkKey;
        // Generate all address types
        const legacyAddr = await BBMTLibNativeModule.btcAddress(
          btcPub,
          net,
          'legacy',
        );
        const segwitAddr = await BBMTLibNativeModule.btcAddress(
          btcPub,
          net,
          'segwit-native',
        );
        const segwitCompAddr = await BBMTLibNativeModule.btcAddress(
          btcPub,
          net,
          'segwit-compatible',
        );
        // Store all addresses
        appConfigRepository.set('legacyAddress', legacyAddr);
        appConfigRepository.set('segwitAddress', segwitAddr);
        appConfigRepository.set('segwitCompatibleAddress', segwitCompAddr);
        setLegacyAddress(legacyAddr);
        setSegwitAddress(segwitAddr);
        setSegwitCompatibleAddress(segwitCompAddr);
        // Keyshare role label (same rule for local and Nostr wallets)
        setParty(getKeyshareDisplayLabel(ks));
        // Get current address type and generate address
        setAddressType(addrType);
        // Generate and store current address
        const btcAddress = await BBMTLibNativeModule.btcAddress(
          btcPub,
          net,
          addrType,
        );
        appConfigRepository.set(CONFIG_KEYS.CURRENT_ADDRESS, btcAddress);
        setAddress(btcAddress);
        // Set up API URL — use per-network resolved base (testnet must not use global mainnet `api`).
        const apiResolved = resolveStoredMempoolApiBase(networkKey);
        let api = apiResolved.endsWith('/')
          ? apiResolved.substring(0, apiResolved.length - 1)
          : apiResolved;
        appConfigRepository.set(`api_${networkKey}`, api);
        appConfigRepository.set('api', api);
        await ensureMempoolApiApplied(networkKey, api);
        // DB → UI: seed price + balance from SQLite
        refreshFromDBRef.current();
        setLoading(false);
        isInitializedRef.current = true;
        setIsInitialized(true);
        walletIdentityRef.current = `${networkKey}|${addrType}|${ks.pub_key}`;
        if (useLegacyPath) {
          const doNotRemind = appConfigRepository.get(
            CONFIG_KEYS.LEGACY_WALLET_DO_NOT_REMIND,
          );
          if (doNotRemind !== 'yes') {
            setTimeout(() => {
              setIsLegacyWalletModalVisible(true);
            }, 500);
          }
        }
        fetchDataRef.current?.();
        dbg('Wallet initialization completed successfully');
      } catch (error) {
        dbg('Error initializing wallet:', error);
        showErrorToast('Failed to initialize wallet. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [
    showErrorToast,
    isInitialized,
    address,
    hasCachedData,
    navigation,
    network,
    activeNetwork,
    showMempoolPlayground,
    showUtxosTab,
    showAddressesTab,
    showPsbtTab,
    showWalletTab,
    refreshUserContext,
  ]);
  // Start background sync after the first user refresh session so Home
  // owns the initial network pass. Same network/type updates config in place.
  useEffect(() => {
    if (!syncEngineReady || !walletAddressesReady || !apiBase || !network) {
      return;
    }
    const hasAddrs = walletAddresses.length > 0 || !!address;
    if (!hasAddrs) {
      return;
    }
    const resolvedApi = resolveStoredMempoolApiBase(network);
    const addrs =
      walletAddresses.length > 0 ? walletAddresses : address ? [address] : [];
    if (addrs.length === 0) {
      return;
    }
    const cleanApi = resolvedApi.replace(/\/+$/, '').replace(/\/api\/?$/, '');
    const effectiveAddrType = addressType || userAddressType || 'segwit-native';
    const config = {
      addresses: addrs.map(a => ({address: a, network})),
      network,
      addressType: effectiveAddrType,
      apiBase: `${cleanApi}/api`,
      onSyncComplete: () => {
        dbg(
          '[WalletHome] SyncCoordinator cycle complete — refreshing UI from DB',
        );
        refreshFromDBRef.current();
        setLastSyncFailed(false);
      },
      onAddressesChanged: (newAddrs: string[]) => {
        dbg(
          '[WalletHome] SyncCoordinator discovered new addresses',
          newAddrs.length,
        );
        setWalletAddresses(newAddrs);
      },
      onSyncStatus: setSyncStatus,
      onSyncFailed: (err: unknown) => {
        if (!homeFocusedRef.current) {
          return;
        }
        const isTimeout = isBalanceRecheckTimeout(err);
        setSyncErrorMessage(
          isTimeout
            ? 'Request timed out — cached data'
            : 'Sync failed — showing cached data',
        );
        setLastSyncFailed(true);
      },
    };
    syncCoordinator.start(config);
    return () => {
      syncCoordinator.stop();
    };
  }, [
    syncEngineReady,
    walletAddressesReady,
    network,
    apiBase,
    addressType,
    userAddressType,
    address,
    walletAddresses,
  ]);
  useEffect(() => {
    if (!syncEngineReady || !walletAddressesReady || !network) {
      return;
    }
    const addrs =
      walletAddresses.length > 0 ? walletAddresses : address ? [address] : [];
    if (addrs.length === 0) {
      return;
    }
    const resolvedApi = resolveStoredMempoolApiBase(network);
    const cleanApi = resolvedApi.replace(/\/+$/, '').replace(/\/api\/?$/, '');
    const effectiveAddrType = addressType || userAddressType || 'segwit-native';
    syncCoordinator.updateConfig({
      addresses: addrs.map(a => ({address: a, network})),
      network,
      addressType: effectiveAddrType,
      apiBase: `${cleanApi}/api`,
    });
  }, [
    walletAddresses,
    address,
    syncEngineReady,
    walletAddressesReady,
    network,
    addressType,
    userAddressType,
  ]);
  const handleBlurred = () => {
    const blurr = !isBlurred;
    setIsBlurred(blurr);
    appConfigRepository.set(
      CONFIG_KEYS.BALANCE_HIDDEN,
      blurr ? 'true' : 'false',
    );
  };
  const resolveNostrTransportSupport = useCallback(async (): Promise<boolean> => {
    try {
      const keyshare = await getKeyshareMetadata();
      return !!(keyshare?.nostr_npub && keyshare.nostr_npub.trim() !== '');
    } catch (error) {
      dbg('Error checking keyshare for Nostr support:', error);
      return false;
    }
  }, []);
  const handleSend = async (
    to: string,
    amountSats: Big,
    feeSats: Big,
    spendingHash: string,
    utxosJson?: string | null,
    changeAddress?: string | null,
    brantaInitiated?: boolean,
    replacement?: {replacedTxId?: string; skipChangeIndexBump?: boolean},
  ) => {
    try {
      if (isSending || !(amountSats.gt(0) && feeSats.gt(0) && to)) {
        return;
      }
    } catch (error) {
      dbg('WalletHome: handleSend validation failed', error);
      showAppNotice(
        'Send failed',
        'Could not start co-signing. Please try again.',
      );
      return;
    }
    setIsSending(true);
    const sendClosed = armModalDismiss(sendDismissRef);
    setIsSendModalVisible(false);
    try {
      const hasNostrSupport = await resolveNostrTransportSupport();
      setIsNostrTransportSupported(hasNostrSupport);
      // CRITICAL: Compute derivation path, from address, and ensure network is in native format
      // This ensures all parameters are correctly propagated to pairing screens
      let derivationPath = '';
      let fromAddress = '';
      try {
        const keyshare = await getKeyshareMetadata();
        if (keyshare) {
          const useLegacyPath = resolveUseLegacyDerivationPaths(keyshare);
          const currentAddressType = addressType || 'segwit-native';
          const externalIndex = await getExternalIndex(
            network || 'mainnet',
            currentAddressType,
          );
          derivationPath = getReceivePath(
            network,
            currentAddressType,
            useLegacyPath,
            externalIndex,
          );
          // Derive the public key using the computed derivation path (current receive address)
          const publicKey = await BBMTLibNativeModule.derivePubkey(
            keyshare.pub_key,
            await resolveChaincodeHex(),
            derivationPath,
          );
          // Compute from address using native network format (canonical 'testnet4')
          const nativeNetwork = network || 'mainnet'; // Keep native format
          fromAddress = await BBMTLibNativeModule.btcAddress(
            publicKey,
            nativeNetwork,
            currentAddressType,
          );
          dbg(
            '=== WalletHome: Computed derivation path and from address for sender device ===',
            {
              network: nativeNetwork,
              addressType: currentAddressType,
              derivationPath,
              fromAddress,
              useLegacyPath,
            },
          );
        }
      } catch (error) {
        dbg(
          'Error computing derivation path and from address for send:',
          error,
        );
      }
      setCurrentDerivationPath(derivationPath);
      setComputedFromAddress(fromAddress);
      // Store params and show transport selector after a brief delay
      const parsedUtxoCount = (() => {
        if (!utxosJson) return undefined;
        try {
          return (JSON.parse(utxosJson) as unknown[]).length;
        } catch {
          return undefined;
        }
      })();
      setPendingSendParams({
        to,
        amountSats,
        feeSats,
        spendingHash,
        utxosJson: utxosJson ?? null,
        utxoCount: parsedUtxoCount,
        changeAddress: changeAddress ?? null,
        brantaInitiated: brantaInitiated === true,
        replacedTxId: replacement?.replacedTxId ?? null,
        skipChangeIndexBump: replacement?.skipChangeIndexBump === true,
      });
      await sendClosed;
      setIsTransportModalVisible(true);
      setIsSending(false);
    } catch (error) {
      dbg('WalletHome: handleSend failed', error);
      setIsSending(false);
      showAppNotice(
        'Send failed',
        'Could not start co-signing. Please try again.',
      );
    }
  };
  const navigateToPairing = async (transport: 'local' | 'nostr') => {
    if (!pendingSendParams) return;
    const {to, amountSats, feeSats, spendingHash} = pendingSendParams;
    const toAddress = to;
    const satoshiAmount = amountSats.toString().split('.')[0];
    const satoshiFees = feeSats.toString().split('.')[0];
    const rate = Number.isFinite(btcRate) ? btcRate : 0;
    const fiatAmount = amountSats.times(rate).div(1e8).toFixed(2);
    const fiatFees = feeSats.times(rate).div(1e8).toFixed(2);
    // CRITICAL: In send mode, ALL parameters MUST come from route params (no fallbacks)
    // If scanned from QR, use QR values; otherwise use computed values from handleSend
    let addressTypeToUse = '';
    let derivationPathToUse = '';
    let networkToUse = '';
    let fromAddressToUse = '';
    if (scannedFromQR) {
      // Use values from scanned QR code
      addressTypeToUse =
        scannedAddressType && scannedAddressType.trim() !== ''
          ? scannedAddressType
          : '';
      derivationPathToUse =
        currentDerivationPath && currentDerivationPath.trim() !== ''
          ? currentDerivationPath
          : '';
      networkToUse =
        scannedNetwork && scannedNetwork.trim() !== '' ? scannedNetwork : '';
      // For QR scan, fromAddress will be computed by pairing screen from derivationPath
      fromAddressToUse = '';
    } else {
      // Use computed values from handleSend (sender device)
      addressTypeToUse = addressType || 'segwit-native';
      derivationPathToUse = currentDerivationPath;
      networkToUse = network || 'mainnet'; // Keep native format
      fromAddressToUse = computedFromAddress;
    }
    // Validate required parameters
    if (!addressTypeToUse || addressTypeToUse.trim() === '') {
      showAppNotice('Error', 'Address type is required for send transaction');
      return;
    }
    if (!derivationPathToUse || derivationPathToUse.trim() === '') {
      showAppNotice('Error', 'Derivation path is required for send transaction');
      return;
    }
    if (!networkToUse || networkToUse.trim() === '') {
      showAppNotice('Error', 'Network is required for send transaction');
      return;
    }
    const routeName =
      transport === 'local' ? 'Devices Pairing' : 'Nostr Connect';
    const navigationParams: Record<string, unknown> = {
      mode: 'send_btc',
      addressType: addressTypeToUse.trim(), // MANDATORY: address type from sender or QR
      toAddress,
      satoshiAmount,
      fiatAmount,
      satoshiFees,
      fiatFees,
      selectedCurrency,
      spendingHash,
      derivationPath: derivationPathToUse.trim(), // MANDATORY: derivation path from sender or QR
      network: networkToUse.trim(), // MANDATORY: network from sender or QR (native format)
    };
    if (
      pendingSendParams.utxosJson &&
      pendingSendParams.utxosJson.trim() !== ''
    ) {
      navigationParams.utxosJson = pendingSendParams.utxosJson;
    }
    if (
      pendingSendParams.changeAddress &&
      pendingSendParams.changeAddress.trim() !== ''
    ) {
      navigationParams.changeAddress = pendingSendParams.changeAddress;
    }
    if (pendingSendParams.brantaInitiated) {
      navigationParams.brantaInitiated = true;
    }
    if (pendingSendParams.replacedTxId) {
      navigationParams.replacedTxId = pendingSendParams.replacedTxId;
    }
    if (pendingSendParams.skipChangeIndexBump) {
      navigationParams.skipChangeIndexBump = true;
    }
    const transportClosed = armModalDismiss(transportDismissRef);
    setIsTransportModalVisible(false);
    await transportClosed;
    dbg('=== WalletHome: Navigating to pairing screen ===', {
      routeName,
      transport,
      scannedFromQR,
      params: {
        addressType: addressTypeToUse,
        derivationPath: derivationPathToUse,
        network: networkToUse,
        fromAddress: fromAddressToUse,
        toAddress,
        satoshiAmount,
        satoshiFees,
      },
      source: {
        scannedAddressType,
        scannedNetwork,
        currentDerivationPath,
        computedFromAddress,
        walletAddressType: addressType,
        walletNetwork: network,
      },
    });
    navigation.dispatch(
      CommonActions.navigate({
        name: routeName,
        params: navigationParams,
      }),
    );
    setPendingSendParams(null);
    setScannedFromQR(false); // Reset flag
    setScannedAddressType(''); // Reset scanned address type
    setCurrentDerivationPath(''); // Reset derivation path
    setScannedNetwork(''); // Reset scanned network
    setComputedFromAddress(''); // Reset computed from address
  };
  const stopSendQrScan = useCallback(() => {
    setIsQRScannerVisible(false);
    setIsAndroidSendScanning(false);
    isSendScanningRef.current = false;
    sendScanSessionIdRef.current = 0;
    sendUrDecoderRef.current = null;
    setSendUrProgress(null);
    if (Platform.OS === 'android') {
      try {
        BarcodeZxingScan.stopContinuousScan();
        BarcodeZxingScan.updateProgressText('');
      } catch {
        // Scanner may already be closed.
      }
    }
  }, []);

  const finalizeExtensionSendHandoff = useCallback(
    (decoded: DecodedSendBitcoinPipe): 'continue' | 'done' => {
      const walletNetwork = network || 'mainnet';
      const qrNetwork = decoded.network?.trim() || walletNetwork;
      if (!validateBitcoinAddressEnhanced(decoded.toAddress, qrNetwork)) {
        showAppNotice(
          'Invalid Address',
          'The scanned QR code contains an invalid Bitcoin address.',
        );
        return 'done';
      }
      const amountSats = Big(decoded.amountSats);
      const feeSats = Big(decoded.feeSats);
      if (amountSats.lte(0) || feeSats.lte(0)) {
        showAppNotice(
          'Invalid Amount',
          'The scanned QR code contains invalid amount or fee values.',
        );
        return 'done';
      }
      dbg('=== WalletHome: Processing scanned QR code data ===', {
        decoded: {
          toAddress: decoded.toAddress,
          amountSats: decoded.amountSats,
          feeSats: decoded.feeSats,
          spendingHash: decoded.spendingHash,
          addressType: decoded.addressType,
          derivationPath: decoded.derivationPath,
          network: decoded.network,
        },
      });
      if (decoded.addressType) {
        setScannedAddressType(decoded.addressType);
      }
      if (decoded.derivationPath) {
        setCurrentDerivationPath(decoded.derivationPath);
      }
      if (decoded.network) {
        setScannedNetwork(decoded.network);
      }
      let utxoCount: number | undefined;
      if (decoded.utxosJson) {
        try {
          const parsedUtxos = JSON.parse(decoded.utxosJson);
          if (Array.isArray(parsedUtxos)) {
            utxoCount = parsedUtxos.length;
          }
        } catch (e) {
          dbg('WalletHome: Failed to parse utxosJson from QR', e);
        }
      }
      setPendingSendParams({
        to: decoded.toAddress,
        amountSats,
        feeSats,
        spendingHash: decoded.spendingHash || '',
        utxosJson: decoded.utxosJson || null,
        utxoCount,
        changeAddress: decoded.changeAddress || null,
      });
      setScannedFromQR(true);
      (async () => {
        const hasNostrSupport = await resolveNostrTransportSupport();
        setIsNostrTransportSupported(hasNostrSupport);
        setIsTransportModalVisible(true);
      })().catch(e => {
        dbg('Failed to resolve Nostr transport support:', e);
      });
      return 'done';
    },
    [network, resolveNostrTransportSupport],
  );

  // Process scanned QR data: if raw data is a valid address for current network, open SendBitcoinModal; else try decodeSendBitcoinQR
  const processScannedQRData = useCallback(
    (qrData: string): 'continue' | 'done' => {
      dbg('Scanned QR data:', qrData.substring(0, 100));
      const trimmed = qrData.trim();

      if (
        shouldIgnoreNonUrDuringSendScan(
          trimmed,
          sendUrDecoderRef.current !== null,
        )
      ) {
        return 'continue';
      }

      if (trimmed.toLowerCase().startsWith('ur:')) {
        const urType = urTypeFromPart(trimmed);
        if (urType !== 'bytes') {
          dbg('WalletHome: ignoring non-bytes UR type', urType);
          return 'continue';
        }
        if (!sendUrDecoderRef.current) {
          sendUrDecoderRef.current = createUrDecoder();
        }
        const urResult = receiveUrBytesPart(sendUrDecoderRef.current, trimmed);
        if (urResult.kind === 'progress') {
          setSendUrProgress(urResult.progress);
          return 'continue';
        }
        if (urResult.kind === 'complete') {
          sendUrDecoderRef.current = null;
          setSendUrProgress(null);
          return processScannedQRData(urResult.payload);
        }
        // Bad / ignored UR frame: keep the decoder so Android junk does not reset progress.
        return 'continue';
      }

      // Extension pairing: pairing_code=... from Bold extension QR
      const pairingCode = parsePairingCodeFromScannedData(trimmed);
      if (pairingCode) {
        if (extensionBindAlertShownRef.current) {
          return 'done';
        }
        extensionBindAlertShownRef.current = true;
        setPendingExtensionPairingCode(pairingCode);
        setIsExtensionPairingModalVisible(true);
        return 'done';
      }

      if (looksLikeSendBitcoinPipeQr(trimmed)) {
        const pipeDecoded = parseSendBitcoinPipeQr(trimmed);
        if (pipeDecoded) {
          return finalizeExtensionSendHandoff(pipeDecoded);
        }
        return 'continue';
      }

      // Support BIP-21 / universal pay links and plain addresses via shared parser
      const parsed = parseIncomingUrl(trimmed);
      let addressCandidate: string;
      let amountBtc: string | undefined;
      if (parsed.kind === 'bitcoin-pay') {
        addressCandidate = parsed.address;
        amountBtc = parsed.amountBtc;
      } else {
        addressCandidate =
          extractBitcoinAddressFromPaymentInput(trimmed) ?? trimmed;
      }

      // Check if this is a Branta-enhanced BIP-21 URI (contains branta_id and branta_secret params)
      // Treat as normal BIP-21 URI PLUS trigger merchant lookup in parallel when enabled
      let initialBrantaQr: string | undefined;
      try {
        const hasBrantaParams = trimmed.includes('branta_id') &&
                               trimmed.includes('branta_secret');
        if (hasBrantaParams && isBrantaEnabled()) {
          dbg('Detected Branta ZK params in BIP-21 URI, will lookup merchant info');
          initialBrantaQr = trimmed;
        }
      } catch (brantaCheckErr) {
        dbg('Error checking Branta params', brantaCheckErr);
      }

      const networkForValidation = network || 'mainnet';
      if (
        addressCandidate &&
        validateBitcoinAddressEnhanced(addressCandidate, networkForValidation)
      ) {
        setInitialSendAddress(addressCandidate);
        setInitialSendAmountBtc(amountBtc ?? null);
        if (initialBrantaQr) {
          setInitialSendBrantaRawQr(initialBrantaQr);
        }
        setIsSendModalVisible(true);
        return 'done';
      }
      const otherNetwork =
        networkForValidation === 'mainnet' ? 'testnet' : 'mainnet';
      if (
        addressCandidate &&
        validateBitcoinAddressEnhanced(addressCandidate, otherNetwork)
      ) {
        const now = Date.now();
        if (
          lastInvalidQrRef.current.data === qrData &&
          now - lastInvalidQrRef.current.time < 2000
        ) {
          return 'continue';
        }
        lastInvalidQrRef.current = {data: qrData, time: now};
        const currentLabel =
          networkForValidation === 'mainnet' ? 'mainnet' : 'testnet';
        const addressLabel = otherNetwork === 'mainnet' ? 'mainnet' : 'testnet';
        showAppNotice(
          'Wrong network',
          `This address is for ${addressLabel} but you're on ${currentLabel}. Switch network in Settings or scan an address for ${currentLabel}.`,
        );
        return 'done';
      }
      return 'continue';
    },
    [finalizeExtensionSendHandoff, network],
  );

  const setupSendScanListener = useCallback(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    if (sendContinuousScanSubRef.current) {
      sendContinuousScanSubRef.current.remove();
      sendContinuousScanSubRef.current = null;
    }
    sendContinuousScanSubRef.current = DeviceEventEmitter.addListener(
      'BarcodeZxingScanContinuous',
      (event: {data?: string; error?: string}) => {
        if (event.error) {
          // Send BIP-21 success closes the capture activity with RESULT_CANCELED.
          // Ignore that here only. Airgap restore uses QRScanner, which still
          // treats Back / cancel as onClose so the HUD can dismiss.
          if (!String(event.error).toLowerCase().includes('cancel')) {
            dbg('WalletHome: Android send scan error', event.error);
          }
          stopSendQrScan();
          return;
        }
        if (!event.data) {
          return;
        }
        if (!isSendScanningRef.current && sendScanSessionIdRef.current === 0) {
          return;
        }
        if (!isSendScanningRef.current) {
          isSendScanningRef.current = true;
          setIsAndroidSendScanning(true);
        }
        const outcome = processScannedQRData(event.data);
        if (outcome === 'done') {
          stopSendQrScan();
        }
      },
    );
  }, [processScannedQRData, stopSendQrScan]);

  const startAndroidSendQrScan = useCallback(() => {
    if (isSendScanningRef.current) {
      return;
    }
    setupSendScanListener();
    sendUrDecoderRef.current = null;
    setSendUrProgress(null);
    BarcodeZxingScan.updateProgressText('');
    sendScanSessionIdRef.current = (sendScanSessionIdRef.current || 0) + 1;
    const currentSessionId = sendScanSessionIdRef.current;
    isSendScanningRef.current = true;
    setIsAndroidSendScanning(true);
    sendScanStartedAtRef.current = Date.now();
    if (BarcodeZxingScan.setScanHud) {
      BarcodeZxingScan.setScanHud('Scan Send Bitcoin QR', !!areHapticsEnabled());
    }
    BarcodeZxingScan.showQrReaderContinuous((scanError: unknown, data: unknown) => {
      if (scanError) {
        dbg('WalletHome: Failed to start Android send scanner', scanError);
        stopSendQrScan();
        return;
      }
      if (data === 'SCANNER_STARTED') {
        if (sendScanSessionIdRef.current !== currentSessionId) {
          return;
        }
        isSendScanningRef.current = true;
        setIsAndroidSendScanning(true);
        setTimeout(() => {
          BarcodeZxingScan.updateProgressText(
            withElapsedScanLabel(
              'Scanning send QR…',
              elapsedScanSecondsSince(sendScanStartedAtRef.current),
            ),
          );
        }, 100);
      }
    });
  }, [setupSendScanListener, stopSendQrScan]);

  // Handle QR scan for send bitcoin data
  const handleScanQRForSend = useCallback(() => {
    sendUrDecoderRef.current = null;
    setSendUrProgress(null);
    if (Platform.OS === 'android') {
      if (isSendScanningRef.current || isAndroidSendScanning) {
        stopSendQrScan();
        setTimeout(() => {
          startAndroidSendQrScan();
        }, 250);
      } else {
        startAndroidSendQrScan();
      }
      return;
    }
    isSendScanningRef.current = true;
    setIsQRScannerVisible(true);
  }, [isAndroidSendScanning, startAndroidSendQrScan, stopSendQrScan]);

  useEffect(() => {
    if (Platform.OS === 'android' && isAndroidSendScanning && sendUrProgress) {
      BarcodeZxingScan.updateProgressText(
        withElapsedScanLabel(
          `Send QR scanning… ${formatUrFragmentProgress(sendUrProgress)}`,
          elapsedScanSecondsSince(sendScanStartedAtRef.current),
        ),
      );
    } else if (Platform.OS === 'android' && isAndroidSendScanning && !sendUrProgress) {
      BarcodeZxingScan.updateProgressText(
        withElapsedScanLabel(
          'Scanning send QR…',
          elapsedScanSecondsSince(sendScanStartedAtRef.current),
        ),
      );
    }
  }, [sendUrProgress, isAndroidSendScanning]);

  useEffect(() => {
    return () => {
      if (sendContinuousScanSubRef.current) {
        sendContinuousScanSubRef.current.remove();
        sendContinuousScanSubRef.current = null;
      }
    };
  }, []);
  // Animated style for balance update
  const balanceAnimatedStyle = useAnimatedStyle(() => ({
    opacity: DISSOLVE_FADE ? 1 : balanceUpdateAnimation.value,
  }));

  // Breathe the cached balance while syncing so the value stays readable
  // but the user can see a refresh is in progress. Calm 1.6s cycle to
  // match the extension; reduced motion holds a steady dim instead.
  useEffect(() => {
    if (isBalanceLoading && reduceMotion) {
      shimmerOpacity.value = withTiming(0.7, {duration: 200});
    } else if (isBalanceLoading) {
      shimmerOpacity.value = withRepeat(
        withSequence(
          withTiming(1.0, {duration: 800}),
          withTiming(0.45, {duration: 800}),
        ),
        -1,
        false,
      );
    } else {
      shimmerOpacity.value = withTiming(1.0, {duration: 200});
    }
  }, [isBalanceLoading, reduceMotion, shimmerOpacity]);

  const shimmerAnimStyle = useAnimatedStyle(() => ({
    opacity: DISSOLVE_FADE ? 1 : shimmerOpacity.value,
  }));

  /**
   * Fiat display value derived from balanceBTC × btcRate so the two rows are
   * always consistent.  Falls back to the stored balanceFiat only when the
   * price has not been loaded yet (btcRate === 0).
   */
  const displayFiat = useMemo(() => {
    if (balanceFiat === '-') {
      return '-';
    }
    if (btcRate > 0) {
      return (parseFloat(balanceBTC || '0') * btcRate).toFixed(2);
    }
    return balanceFiat;
  }, [balanceBTC, balanceFiat, btcRate]);

  const sendBitcoinData = useMemo(() => {
    if (!pendingSendParams) {
      return null;
    }
    const rate = Number.isFinite(btcRate) ? btcRate : 0;
    const fiatFromSats = (sats: Big) => {
      try {
        return sats.times(rate).div(1e8).toFixed(2);
      } catch {
        return '0.00';
      }
    };
    try {
      return {
        toAddress: pendingSendParams.to,
        amountSats: pendingSendParams.amountSats.toString().split('.')[0],
        feeSats: pendingSendParams.feeSats.toString().split('.')[0],
        spendingHash: pendingSendParams.spendingHash,
        addressType:
          (scannedFromQR && scannedAddressType) || addressType || '',
        derivationPath: currentDerivationPath,
        network:
          (scannedFromQR && scannedNetwork) || network || 'mainnet',
        fromAddress: address,
        fiatAmount: fiatFromSats(pendingSendParams.amountSats),
        fiatFees: fiatFromSats(pendingSendParams.feeSats),
        selectedCurrency,
        utxosJson: pendingSendParams.utxosJson || null,
        utxoCount: pendingSendParams.utxoCount,
        changeAddress: pendingSendParams.changeAddress || null,
      };
    } catch (error) {
      dbg('WalletHome: sendBitcoinData build failed', error);
      return {
        toAddress: pendingSendParams.to || '',
        amountSats: '0',
        feeSats: '0',
        spendingHash: pendingSendParams.spendingHash || '',
        addressType:
          (scannedFromQR && scannedAddressType) || addressType || '',
        derivationPath: currentDerivationPath,
        network:
          (scannedFromQR && scannedNetwork) || network || 'mainnet',
        fromAddress: address,
        fiatAmount: '0.00',
        fiatFees: '0.00',
        selectedCurrency,
        utxosJson: null,
        utxoCount: undefined,
        changeAddress: pendingSendParams.changeAddress || null,
      };
    }
  }, [
    pendingSendParams,
    btcRate,
    addressType,
    scannedAddressType,
    scannedFromQR,
    scannedNetwork,
    currentDerivationPath,
    network,
    address,
    selectedCurrency,
  ]);

  const sendModalBalance = useMemo(() => {
    const raw =
      spendableBTC !== '-' && spendableBTC !== balanceBTC
        ? spendableBTC
        : balanceBTC;
    try {
      if (raw == null || raw === '' || raw === '-' || raw === 'NaN') {
        return Big(0);
      }
      return Big(raw);
    } catch {
      return Big(0);
    }
  }, [spendableBTC, balanceBTC]);

  const pendingChipLabel = useMemo(() => {
    if (pendingSats === 0) {
      return '';
    }
    const amt = formatBitcoinDisplay(Math.abs(pendingSats) / 1e8, {
      inSats: showSats,
      formatted: balanceFormattingEnabled,
    });
    return pendingSats > 0 ? `⏳ +${amt} incoming` : `⏳ −${amt} outgoing`;
  }, [pendingSats, showSats, balanceFormattingEnabled]);

  const sendModalRate = useMemo(() => {
    try {
      return Number.isFinite(btcRate) ? Big(btcRate) : Big(0);
    } catch {
      return Big(0);
    }
  }, [btcRate]);

  if (loading && !isInitialized) {
    return <WalletSkeleton />;
  }
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.contentContainer}>
        <View style={styles.walletHeader}>
          <View style={styles.balanceContainer}>
            {/* Eye icon on left */}
            <AppPressable
              onPress={() => {
                handleBlurred();
              }}
              style={styles.balanceEyeIcon}
              android_ripple={{color: 'rgba(0,0,0,0.1)'}}
              accessibilityLabel={isBlurred ? 'Show balance' : 'Hide balance'}
              accessibilityRole="button">
              <Image
                source={
                  isBlurred
                    ? require('../assets/eye-off-icon.png')
                    : require('../assets/eye-on-icon.png')
                }
                style={styles.balanceIcon}
                resizeMode="contain"
                accessibilityLabel={
                  isBlurred ? 'Balance hidden' : 'Balance visible'
                }
              />
            </AppPressable>
            {/* Balance content in center */}
            <View style={styles.balanceContentContainer}>
              {balanceError && !isBlurred ? (
                <View style={styles.balanceErrorContainer}>
                  <AppText style={styles.balanceErrorText}>
                    {balanceError}
                  </AppText>
                </View>
              ) : (
                <>
                  <Animated.View
                    style={[styles.balanceRowWithMargin, balanceAnimatedStyle]}
                    pointerEvents="box-none">
                    <AppPressable
                      style={styles.balanceTouchable}
                      onPress={() => {
                        handleBlurred();
                      }}
                      android_ripple={{color: 'rgba(0,0,0,0.1)'}}
                      accessibilityLabel={`Bitcoin balance: ${
                        isBlurred
                          ? 'hidden'
                          : formatBitcoinDisplay(balanceBTC || '0', {
                              inSats: showSats,
                              formatted: balanceFormattingEnabled,
                            })
                      }`}
                      accessibilityHint="Double tap to toggle balance visibility"
                      accessibilityRole="button">
                      <Animated.View
                        style={[shimmerAnimStyle, styles.balanceAmountText]}>
                        <Text
                          style={styles.balanceBTC}
                          numberOfLines={1}
                          adjustsFontSizeToFit={true}
                          minimumFontScale={0.5}
                          allowFontScaling={true}>
                          {isBlurred
                            ? showSats
                              ? '********* ₿'
                              : '********* BTC'
                            : formatBitcoinDisplay(balanceBTC || '0', {
                                inSats: showSats,
                                formatted: balanceFormattingEnabled,
                              })}
                        </Text>
                      </Animated.View>
                    </AppPressable>
                  </Animated.View>
                  {btcRate > 0 && (
                    <Animated.View
                      style={[
                        styles.balanceRowWithMargin,
                        balanceAnimatedStyle,
                      ]}
                      pointerEvents="box-none">
                      <AppPressable
                        style={styles.balanceTouchable}
                        onPress={() => {
                          handleBlurred();
                        }}
                        android_ripple={{color: 'rgba(0,0,0,0.1)'}}
                        accessibilityLabel={`Fiat balance: ${
                          isBlurred
                            ? 'hidden'
                            : (() => {
                                const fiatValue =
                                  displayFiat === '-' ? '0' : displayFiat;
                                return balanceFormattingEnabled
                                  ? `${getCurrencySymbol(
                                      selectedCurrency,
                                    )}${presentFiat(fiatValue)}`
                                  : `${getCurrencySymbol(
                                      selectedCurrency,
                                    )}${fiatValue}`;
                              })()
                        }`}
                        accessibilityHint="Double tap to toggle balance visibility"
                        accessibilityRole="button">
                        <Animated.View
                          style={[shimmerAnimStyle, styles.balanceAmountText]}>
                          <Text
                            style={styles.balanceFiat}
                            numberOfLines={1}
                            adjustsFontSizeToFit={true}
                            minimumFontScale={0.6}
                            allowFontScaling={true}>
                            {isBlurred
                              ? `${getCurrencySymbol(selectedCurrency)} ******`
                              : (() => {
                                  const fiatValue =
                                    displayFiat === '-' ? '0' : displayFiat;
                                  const symbol =
                                    getCurrencySymbol(selectedCurrency);
                                  const numeric = Number(fiatValue);
                                  if (!Number.isFinite(numeric)) {
                                    return '-';
                                  }
                                  const formattedFiat = balanceFormattingEnabled
                                    ? presentFiat(numeric)
                                    : fiatValue;
                                  return symbol + formattedFiat;
                                })()}
                          </Text>
                        </Animated.View>
                      </AppPressable>
                    </Animated.View>
                  )}
                  {!isBlurred && pendingSats !== 0 && (
                    <View style={styles.pendingChip}>
                      <Text
                        style={styles.pendingChipText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.85}
                        allowFontScaling
                        ellipsizeMode="clip"
                        accessibilityLabel={pendingChipLabel}>
                        {pendingChipLabel}
                      </Text>
                    </View>
                  )}
                </>
              )}
            </View>
            {/* Unit toggle on right - always visible */}
            <View style={styles.balanceUnitToggleContainer}>
              <AppPressable
                onPress={() => {
                  const nextShowSats = !showSats;
                  setShowSatsGlobal(nextShowSats);
                  Toast.show({
                    type: 'info',
                    text1: nextShowSats
                      ? 'Satoshis units'
                      : 'Bitcoin units',
                    text2: nextShowSats
                      ? 'Amounts shown in sats — 1 BTC = 100,000,000 sats'
                      : 'Amounts shown in BTC',
                    position: 'top',
                    visibilityTime: 2200,
                  });
                }}
                style={styles.balanceUnitToggle}
                android_ripple={{color: 'rgba(0,0,0,0.1)'}}
                accessibilityLabel={`Switch to ${showSats ? 'BTC' : 'sats'}`}
                accessibilityRole="button">
                <AppText style={styles.balanceUnitToggleText}>
                  {showSats ? '₿' : 'BTC'}
                </AppText>
              </AppPressable>
            </View>
          </View>
          <View style={styles.actions}>
            <AppPressable
              style={[
                styles.actionButton,
                styles.sendButton,
                styles.flexOneMinWidthZero,
                (isCheckingBalanceForSend ||
                  indexingStatus.phase === 'scanning' ||
                  indexingStatus.phase === 'syncing' ||
                  indexingStatus.phase === 'waitingOnline' ||
                  walletRepository.getHdState(
                    network,
                    addressType || userAddressType || 'segwit-native',
                  )?.restoreDone !== true) &&
                  styles.sendButtonDisabled,
              ]}
              onPress={async () => {
                const effectiveType =
                  addressType || userAddressType || 'segwit-native';
                const restoreDone =
                  walletRepository.getHdState(network, effectiveType)
                    ?.restoreDone === true;
                if (
                  !restoreDone ||
                  indexingStatus.phase === 'scanning' ||
                  indexingStatus.phase === 'syncing' ||
                  indexingStatus.phase === 'waitingOnline'
                ) {
                  Toast.show({
                    type: 'info',
                    text1: 'Wallet still indexing',
                    text2: 'Wait for address discovery to finish before sending.',
                    position: 'top',
                  });
                  return;
                }
                const balance = parseFloat(balanceBTC || '0');
                if (!isWalletOnline()) {
                  if (balance > 0) {
                    setIsSendModalVisible(true);
                  } else {
                    showAppNotice(
                      'Insufficient Balance',
                      "You don't have any satoshis to send.",
                    );
                  }
                  return;
                }
                // Check if balance is 0 or empty
                if (balance <= 0) {
                  // Balance might not be loaded yet, check it
                  setIsCheckingBalanceForSend(true);
                  try {
                    const recheck = await checkBalanceForSend();
                    const decision = decideSendAfterBalanceRecheck(
                      parseFloat(balanceBTC || '0'),
                      recheck,
                    );
                    if (decision.kind === 'openSend') {
                      setIsSendModalVisible(true);
                    } else if (decision.kind === 'insufficient') {
                      showAppNotice(
                        'Insufficient Balance',
                        "You don't have any satoshis to send.",
                      );
                    } else {
                      Toast.show({
                        type: 'info',
                        text1: "Couldn't refresh balance — showing cached data",
                        text2: 'Tap the bar to retry.',
                        position: 'top',
                      });
                      if (decision.openSend) {
                        setIsSendModalVisible(true);
                      } else {
                        showAppNotice(
                          'Could not confirm balance',
                          "Couldn't refresh spendable balance. Tap the bar to retry.",
                        );
                      }
                    }
                  } catch (error) {
                    dbg('Error checking balance for send:', error);
                    Toast.show({
                      type: 'info',
                      text1: "Couldn't refresh balance — showing cached data",
                      text2: 'Tap the bar to retry.',
                      position: 'top',
                    });
                    showAppNotice(
                      'Could not confirm balance',
                      "Couldn't refresh spendable balance. Tap the bar to retry.",
                    );
                  } finally {
                    setIsCheckingBalanceForSend(false);
                  }
                  return;
                }
                setIsSendModalVisible(true);
              }}
              disabled={isCheckingBalanceForSend}
              android_ripple={{color: 'rgba(0,0,0,0.1)'}}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              accessibilityLabel={
                isCheckingBalanceForSend ? 'Checking balance' : 'Send Bitcoin'
              }
              accessibilityHint="Double tap to send Bitcoin. Checking balance if needed."
              accessibilityRole="button"
              accessibilityState={{disabled: isCheckingBalanceForSend}}>
              {isCheckingBalanceForSend ? (
                <ActivityIndicator
                  size="small"
                  color={isDarkMode ? '#211203' : theme.colors.white}
                />
              ) : (
                <>
                  <Image
                    source={require('../assets/send-icon.png')}
                    style={styles.sendButtonIcon}
                    resizeMode="contain"
                    accessibilityLabel="Send icon"
                  />
                  <AppText style={styles.sendButtonText} tone="onPrimary">
                    Send
                  </AppText>
                </>
              )}
            </AppPressable>
            {/* Scan QR button replaces lock button in action row */}
            <AppPressable
              style={[styles.actionButton, styles.addressTypeModalButton]}
              onPress={handleScanQRForSend}
              android_ripple={{color: 'rgba(0,0,0,0.1)'}}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              accessibilityLabel="Scan QR code"
              accessibilityHint="Double tap to scan QR code for sending Bitcoin"
              accessibilityRole="button">
              <Image
                source={require('../assets/scan-icon.png')}
                style={styles.addressTypeButtonIcon}
                resizeMode="contain"
                accessibilityLabel="Scan QR code icon"
              />
            </AppPressable>
            <AppPressable
              style={[
                styles.actionButton,
                styles.receiveButton,
                styles.flexOneMinWidthZero,
              ]}
              disabled={isReceiveBusy}
              onPress={async () => {
                if (isReceiveBusy) {
                  return;
                }
                try {
                  setIsReceiveBusy(true);
                  const ws = WalletService.getInstance();
                  const effectiveAddressType = addressType || 'segwit-native';
                  const apiUrl = resolveStoredMempoolApiBase(network);
                  const restoreDone =
                    walletRepository.getHdState(network, effectiveAddressType)
                      ?.restoreDone === true;

                  if (!restoreDone) {
                    const result = await requestWalletIndexing({
                      network,
                      addressType: effectiveAddressType,
                      apiBase: apiUrl,
                      btcRate,
                    });
                    if (result === 'waitingOnline') {
                      Toast.show({
                        type: 'info',
                        text1: 'Wallet offline',
                        text2: 'Go online to finish indexing, then try Receive.',
                        position: 'top',
                      });
                      return;
                    }
                    if (result === 'failed' || result === 'cancelled') {
                      Toast.show({
                        type: 'error',
                        text1: 'Indexing incomplete',
                        text2: 'Tap the cache bar to retry, then try Receive.',
                        position: 'top',
                      });
                      return;
                    }
                    await refreshUserContext();
                  }

                  // Lightweight frontier bump: if current receive address is already used,
                  // advance external index so the next receive shows a fresh address.
                  await ws.bumpExternalIndexIfCurrentUsed(
                    network,
                    effectiveAddressType,
                    apiUrl,
                  );

                  const info = await ws.getCurrentReceivePathInfo(
                    network,
                    effectiveAddressType,
                  );
                  setReceivePathInfo(info);
                  dbg('[WalletHome] Receive modal: path info', {
                    index: info?.index,
                    path: info?.path,
                  });
                  setIsReceiveModalVisible(true);
                } catch (e) {
                  dbg(
                    '[WalletHome] Receive modal: discovery or path info error',
                    e,
                  );
                  Toast.show({
                    type: 'error',
                    text1: 'Could not open Receive',
                    text2: 'Try again in a moment.',
                    position: 'top',
                  });
                } finally {
                  setIsReceiveBusy(false);
                }
              }}
              android_ripple={{color: 'rgba(0,0,0,0.1)'}}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              accessibilityLabel="Receive Bitcoin"
              accessibilityHint="Double tap to view your Bitcoin address and QR code"
              accessibilityRole="button">
              {isReceiveBusy ? (
                <ActivityIndicator
                  size="small"
                  color={isDarkMode ? '#082422' : '#FFFFFF'}
                />
              ) : (
                <>
                  <Image
                    source={require('../assets/receive-icon.png')}
                    style={styles.receiveButtonIcon}
                    resizeMode="contain"
                    accessibilityLabel="Receive icon"
                  />
                  <AppText style={styles.receiveButtonText} tone="onPrimary">
                    Receive
                  </AppText>
                </>
              )}
            </AppPressable>
          </View>
        </View>
      </View>
      <CacheIndicator
        ref={cacheIndicatorRef}
        timestamps={cacheTimestamps}
        statusMessage={
          indexingStatus.phase === 'scanning' ||
          indexingStatus.phase === 'syncing' ||
          indexingStatus.phase === 'waitingOnline'
            ? indexingStatus.label || undefined
            : syncStatus?.label ?? apiQueueState?.label ?? undefined
        }
        progress={
          indexingStatus.phase === 'scanning' ||
          indexingStatus.phase === 'syncing' ||
          indexingStatus.phase === 'waitingOnline'
            ? undefined
            : syncStatus?.progress ?? apiQueueState?.progress
        }
        syncErrorMessage={
          indexingStatus.phase === 'failed'
            ? indexingStatus.error ?? 'Indexing failed'
            : syncErrorMessage
        }
        lastSyncFailed={
          indexingStatus.phase === 'failed' ? true : lastSyncFailed
        }
        healthHint={
          syncErrorMessage || indexingStatus.phase === 'failed'
            ? null
            : indexingStatus.phase === 'waitingOnline'
              ? 'Go online to scan this wallet'
              : healthHint
        }
        onRefresh={() => {
          if (indexingStatus.phase === 'failed') {
            runOrPromptOnline(() => {
              const effectiveType =
                addressType || userAddressType || 'segwit-native';
              requestWalletIndexing({
                network,
                addressType: effectiveType,
                apiBase: resolveStoredMempoolApiBase(network),
                force: true,
                btcRate,
              });
            });
            return;
          }
          runOrPromptOnline(() => {
            fetchData(true, true);
          });
        }}
        onAbortRequested={() => {
          confirmAppPrompt({
            icon: 'sync',
            title: 'Stop sync?',
            hint: 'Cached data stays on screen.',
            cancelLabel: 'Keep syncing',
            confirmLabel: 'Stop',
          }).then(ok => {
            if (!ok) {
              return;
            }
            setAbortRequested(true);
            cancelWalletIndexing();
            mempoolClient.abortAll();
            apiQueue.clear();
          });
        }}
        onLongPress={() => {
          runOrPromptOnline(() => {
            confirmAppPrompt({
              icon: 'sync',
              title: 'Sync everything?',
              hint: 'Addresses are scanned again. Saved data stays.',
              cancelLabel: 'Not now',
              confirmLabel: 'Sync',
            }).then(async ok => {
              if (!ok) {
                return;
              }
              const effectiveType =
                addressType || userAddressType || 'segwit-native';
              const api = resolveStoredMempoolApiBase(network);
              setIsRefreshing(true);
              try {
                dbg(
                  '[WalletHome] Long-press: full sync via indexing session',
                );
                await requestWalletIndexing({
                  network,
                  addressType: effectiveType,
                  apiBase: api,
                  force: true,
                  btcRate,
                });
                const arr =
                  await WalletService.getInstance().getHdAddressesWithPaths(
                    network,
                    effectiveType,
                  );
                setWalletAddresses(arr.map(a => a.address));
              } catch (e) {
                dbg('[WalletHome] Long-press reconstruction error', e);
              }
              setIsRefreshing(false);
              transactionListRef.current?.reloadFromCache?.();
            });
          });
        }}
        theme={theme}
        isRefreshing={
          ((isRefreshing ||
            !!syncStatus ||
            indexingStatus.phase === 'scanning' ||
            indexingStatus.phase === 'syncing' ||
            indexingStatus.phase === 'waitingOnline') &&
            !abortRequested)
        }
        usingCache={
          !walletOnline ||
          (!isRefreshing &&
            !syncStatus &&
            indexingStatus.phase === 'idle' &&
            !abortRequested &&
            cacheTimestamps.price > 0 &&
            cacheTimestamps.balance > 0 &&
            Date.now() -
              Math.max(cacheTimestamps.price, cacheTimestamps.balance) >
              60000)
        }
      />
      <View style={styles.transactionListContainer}>
        <TransactionList
          ref={transactionListRef}
          baseApi={resolvedWalletApi}
          address={
            walletAddressesReady && walletAddresses.length === 0
              ? address
              : undefined
          }
          addresses={
            walletAddressesReady && walletAddresses.length > 0
              ? walletAddresses
              : undefined
          }
          network={network}
          addressType={addressType || userAddressType}
          onUpdate={handleTransactionUpdate}
          initialTransactions={initialTransactions}
          selectedCurrency={selectedCurrency}
          btcRate={btcRate}
          getCurrencySymbol={getCurrencySymbol}
          deferInitialFetch
          onStartReplacement={payload => {
            handleSend(
              payload.toAddress,
              new Big(payload.amountSats),
              new Big(payload.feeSats),
              payload.spendingHash,
              payload.utxosJson,
              payload.changeAddress,
              false,
              {
                replacedTxId: payload.replacedTxId,
                skipChangeIndexBump: payload.skipChangeIndexBump,
              },
            );
          }}
          onPullRefresh={async () => {
            if (!isWalletOnline()) {
              openWalletOfflineSandbox({
                message:
                  'Your wallet is set to the offline sandbox. Refresh needs the Internet. Cached balances and history stay available while offline.',
                onGoOnline: () => {
                  fetchDataRef.current?.(true, true);
                },
              });
              return;
            }
            await fetchDataRef.current?.(true, true);
          }}
          isBlurred={isBlurred}
        />
      </View>
      {/* Scan QR Button - Hidden, accessible via SendBitcoinModal or other means */}
      {/* QR Scanner Modal */}
      <QRScanner
        visible={isQRScannerVisible}
        onClose={stopSendQrScan}
        onScan={(data: string) => {
          const outcome = processScannedQRData(data);
          if (outcome === 'done') {
            stopSendQrScan();
          }
        }}
        mode="continuous"
        title="Scan Send Bitcoin QR"
        subtitle={
          sendUrProgress && sendUrProgress.total > 1
            ? sendUrProgress.received >= sendUrProgress.total
              ? 'Processing send data…'
              : `Keep scanning animated QR: ${formatUrFragmentProgress(
                  sendUrProgress,
                )}`
            : 'Point camera to Sending Device QR'
        }
        showProgress={!!sendUrProgress && sendUrProgress.total > 1}
        progress={sendUrProgress || undefined}
        closeButtonText="Cancel"
      />
      {/* Extension bind: response QR when scan detected pairing_code */}
      <QRCodeModal
        visible={isExtensionResponseQrVisible}
        onClose={() => {
          setIsExtensionResponseQrVisible(false);
          setExtensionResponseQrData(null);
          extensionBindAlertShownRef.current = false;
        }}
        title="Bold Extension • Scan this QR"
        value={extensionResponseQrData || ''}
        network={network as 'mainnet' | 'testnet'}
        showShareButton={false}
        topRightClose={true}
        nonDismissible={false}
        qrSize={320}
        contentMaxWidth={400}
        qrContentStyle={extensionQrModalStyles.qrPadding}
        ecl="M"
        showLogo={false}
      />
      <ExtensionPairingModal
        visible={isExtensionPairingModalVisible}
        onClose={() => {
          extensionBindAlertShownRef.current = false;
          setIsExtensionPairingModalVisible(false);
          setPendingExtensionPairingCode(null);
        }}
        onConfirm={() => {
          if (pendingExtensionPairingCode) {
            proceedWithExtensionBind(pendingExtensionPairingCode);
            setPendingExtensionPairingCode(null);
            setIsExtensionPairingModalVisible(false);
          }
        }}
      />
      <LegacyWalletModal
        visible={isLegacyWalletModalVisible}
        onCancel={() => setIsLegacyWalletModalVisible(false)}
        onUnderstand={() => setIsLegacyWalletModalVisible(false)}
      />
      <CurrencySelector
        visible={isCurrencySelectorVisible}
        onClose={() => setIsCurrencySelectorVisible(false)}
        onSelect={handleCurrencySelect}
        onRates={rates => {
          setPriceData(rates);
          const rate = rates[selectedCurrency];
          if (rate > 0) {
            setBtcPrice(String(rate));
            setBtcRate(rate);
          }
        }}
        currentCurrency={selectedCurrency}
        availableCurrencies={priceData}
      />
      <SendBitcoinModal
          visible={isSendModalVisible}
          btcToFiatRate={sendModalRate}
          walletBalance={sendModalBalance}
          walletAddress={address}
          initialAddress={initialSendAddress ?? undefined}
          initialAmountBtc={initialSendAmountBtc ?? undefined}
          initialBrantaRawQr={initialSendBrantaRawQr ?? undefined}
          onClose={() => {
            setIsSendModalVisible(false);
            setInitialSendAddress(null);
            setInitialSendAmountBtc(null);
            setInitialSendBrantaRawQr(null);
          }}
          onSend={handleSend}
          onExtensionSendHandoff={decoded => {
            setIsSendModalVisible(false);
            finalizeExtensionSendHandoff(decoded);
          }}
          onDismiss={() => sendDismissRef.current?.()}
          selectedCurrency={selectedCurrency}
        />
      <TransportModeSelector
        visible={isTransportModalVisible}
        onDismiss={() => transportDismissRef.current?.()}
        onClose={() => {
          setIsTransportModalVisible(false);
          setPendingSendParams(null);
          setScannedFromQR(false);
          setScannedAddressType(''); // Reset scanned address type
          setCurrentDerivationPath(''); // Reset derivation path
        }}
        onSelect={(transport: 'local' | 'nostr') => {
          navigateToPairing(transport);
        }}
        title="Co-Sign Via…"
        description=""
        nostrEnabled={isNostrTransportSupported}
        defaultTransport={isNostrTransportSupported ? null : 'local'}
        sendBitcoinData={sendBitcoinData}
        showQRCode={!scannedFromQR} // Don't show QR if data came from scan
      />
      <ReceiveModal
          visible={isReceiveModalVisible}
          address={receivePathInfo?.address ?? address}
          addressType={addressType}
          baseApi={resolvedWalletApi}
          network={network as 'mainnet' | 'testnet'}
          onClose={() => {
            setIsReceiveModalVisible(false);
            setReceivePathInfo(null);
            // Refresh balance and tx history after closing receive (e.g. after sharing address).
            fetchDataRef.current?.();
          }}
          receivePathInfo={receivePathInfo}
        />
      {/* Signed PSBT Modal */}
      <SignedPSBTModal
          visible={!!signedPsbt && isSignedPSBTModalVisible}
          signedPsbtBase64={signedPsbt ?? ''}
          onClose={() => {
            setIsSignedPSBTModalVisible(false);
            setSignedPsbt(null);
          }}
        />
    </SafeAreaView>
  );
};
export default WalletHome;
