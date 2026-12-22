import React, {useCallback, useRef, useState} from 'react';
import {showAppNotice} from '../services/appPrompt';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Linking,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import AppModal from '../components/AppModal';
import AppPressable from '../components/AppPressable';
import StaticQRCode from '../components/StaticQRCode';
import AppText from '../components/AppText';
import GlassModalOverlay from '../components/GlassModalOverlay';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import * as RNFS from 'react-native-fs';
import {safeUnlink} from '../services/rnfsSafe';
import {dbg} from '../utils';
import walletRepository from '../services/repositories/WalletRepository';
import {useTheme} from '../theme';
import {capitalize} from 'lodash';
export type ReceivePathInfo = {path: string; index: number; address: string} | null;

const ReceiveModal: React.FC<{
  address: string;
  addressType: string;
  baseApi: string;
  network: string;
  onClose: () => void;
  /** Keep mounted and pass false so iOS can finish presenting before close. */
  visible?: boolean;
  receivePathInfo?: ReceivePathInfo;
  /** When showing a change address, path chip reads "Change #n" instead of "Receive #n". */
  pathChain?: 'receive' | 'change';
}> = ({
  address,
  addressType,
  baseApi,
  network,
  onClose,
  visible = true,
  receivePathInfo,
  pathChain = 'receive',
}) => {
  const qrRef = useRef<any>(null);
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const {height: windowHeight} = useWindowDimensions();
  const compact = windowHeight < 740;
  const qrSize = compact ? 148 : 200;
  const [isCopied, setIsCopied] = useState(false);
  const openExplorer = useCallback(() => {
    dbg('baseAPI', baseApi);
    const url = `${baseApi.replace('api', '')}address/${address}`;
    dbg('address URL', url);
    Linking.openURL(url).catch(error => {
      dbg('Failed to open explorer:', error);
      showAppNotice(
        'Error',
        'Could not open the explorer. Copy the address instead.',
      );
    });
  }, [address, baseApi]);
  const copyToClipboard = useCallback(() => {
    Clipboard.setString(address);
    // B2: keep this address in the active refresh set until first used.
    walletRepository.pinAddress(network, addressType, address);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 350);
  }, [address, network, addressType]);
  const formatAddressType = (addrType: string) => {
    if (addrType === 'segwit-native') {
      return 'Native SegWit';
    }
    if (addrType === 'segwit-compatible') {
      return 'Nested SegWit';
    }
    if (addrType === 'legacy') {
      return 'Legacy';
    }
    return addrType;
  };
  const shareQRCode = useCallback(async () => {
    dbg('shareQRCode...');
    if (!qrRef.current) {
      showAppNotice('Error', 'QR Code is not ready yet');
      return;
    }
    try {
      await new Promise((resolve, reject) => {
        qrRef.current.toDataURL((base64Data: string) => {
          if (base64Data) {
            dbg('Base64 data generated:', base64Data);
            resolve(base64Data);
          } else {
            reject(new Error('No base64 data returned'));
          }
        });
      }).then(async (base64Data: any) => {
        const filePath = `${RNFS.TemporaryDirectoryPath}/bitcoin-${network}-address.jpg`;
        await safeUnlink(filePath);
        dbg('Writing base64 to file...');
        await RNFS.writeFile(filePath, base64Data, 'base64');
        dbg('Sharing QR code...');
        await Share.open({
          title: 'Bitcoin Receive Address',
          message: `${address}`,
          url: `file://${filePath}`,
          subject: `Bitcoin ${network} Wallet Address`,
          isNewTask: true,
          failOnCancel: false,
        });
        // B2: shared address stays in the active refresh set until first used.
        walletRepository.pinAddress(network, addressType, address);
        dbg('Share completed successfully');
        await safeUnlink(filePath);
      });
    } catch (error) {
      dbg('Error sharing QR code:', error);
      showAppNotice('Error', 'Failed to share QR code');
    }
  }, [address, network, addressType]);
  const styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    receiveSafeArea: {
      flex: 1,
      width: '100%',
    },
    receiveScroll: {
      width: '100%',
    },
    modalContent: {
      backgroundColor: theme.colors.cardBackground,
      padding: compact ? 12 : 16,
      paddingBottom: compact ? 12 : 0,
      borderRadius: 8,
      alignItems: 'center',
      width: '90%',
      maxWidth: 400,
      elevation: 5,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      borderWidth: 1,
      borderColor:
        theme.colors.background === '#ffffff'
          ? theme.colors.blackOverlay10 // Light mode: subtle dark border
          : theme.colors.whiteOverlay20, // Dark mode: subtle light border
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      minHeight: 48,
      marginBottom: compact ? 10 : 20,
      paddingHorizontal: 0,
      overflow: 'visible',
    },
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    title: {
      fontSize: theme.fontSizes?.['2xl'] || 20,
      fontFamily: theme.fontFamilies?.bold,
      color: theme.colors.text,
      flex: 1,
    },
    bitcoinLogo: {
      width: 24,
      height: 24,
      resizeMode: 'contain',
    },
    closeButton: {
      width: 48,
      height: 48,
      minWidth: 48,
      minHeight: 48,
      flexShrink: 0,
      backgroundColor: 'transparent',
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeButtonText: {
      fontSize: theme.fontSizes?.lg || 16,
      fontFamily: theme.fontFamilies?.bold,
      color: theme.colors.text,
      textAlign: 'center',
      verticalAlign: 'middle',
      lineHeight: 30,
    },
    networkBadge: {
      backgroundColor: theme.colors.disabled,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      marginBottom: compact ? 10 : 20,
    },
    networkText: {
      fontSize: theme.fontSizes?.base || 14,
      fontFamily: theme.fontFamilies?.bold,
      color: theme.colors.text, // Fix dark mode readability
    },
    pathChip: {
      backgroundColor:
        theme.colors.background === '#ffffff'
          ? theme.colors.blackOverlay05
          : theme.colors.whiteOverlay10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      marginBottom: compact ? 10 : 16,
      alignSelf: 'center',
    },
    pathChipText: {
      fontSize: theme.fontSizes?.xs || 10,
      fontFamily: theme.fontFamilies?.monospaceMedium,
      color: theme.colors.textSecondary,
    },
    pathChipPathText: {
      fontSize: theme.fontSizes?.xs || 10,
      marginTop: 2,
      fontFamily: theme.fontFamilies?.monospaceMedium,
      color: theme.colors.textSecondary,
    },
    qrContainer: {
      backgroundColor: 'white',
      padding: 8,
      borderRadius: 8,
      marginBottom: compact ? 10 : 20,
      elevation: 2,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
    },
    noPadding: {
      padding: 0,
    },
    addressContainer: {
      width: '100%',
      marginBottom: compact ? 12 : 20,
    },
    addressText: {
      fontSize: theme.fontSizes?.base || 14,
      fontFamily: theme.fontFamilies?.monospaceMedium,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: 16,
    },
    addressTouchable: {
      padding: 12,
      borderRadius: 8,
      backgroundColor: theme.colors.cardBackground,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: compact ? 10 : 16,
      position: 'relative',
    },
    addressTextContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    addressTextInteractive: {
      fontSize: theme.fontSizes?.base || 14,
      fontFamily: theme.fontFamilies?.monospaceMedium,
      color: theme.colors.text, // Fix dark mode readability
      textAlign: 'center',
      flexShrink: 1,
    },
    copyFeedback: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.secondary + '99',
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    copyFeedbackText: {
      color: theme.colors.text, // Fix dark mode readability
      fontSize: theme.fontSizes?.md || 15,
      fontFamily: theme.fontFamilies?.bold,
    },
    addressHint: {
      fontSize: theme.fontSizes?.sm || 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 4,
    },
    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      gap: 12,
      marginTop: 12,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      minHeight: 48,
      elevation: 2,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
    },
    explorerButton: {
      marginTop: 10,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor:
        theme.colors.background === '#ffffff'
          ? theme.colors.blackOverlay05
          : theme.colors.whiteOverlay10,
    },
    explorerButtonText: {
      fontSize: theme.fontSizes?.base || 14,
      fontFamily: theme.fontFamilies?.medium,
      color: theme.colors.text,
      textAlign: 'center',
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 12,
    },
    actionButtonText: {
      color: theme.colors.textOnPrimary,
      fontSize: theme.fontSizes?.lg || 16,
      fontFamily: theme.fontFamilies?.bold,
      marginLeft: 8,
    },
    // Share sits on secondary: bright teal in dark needs dark ink.
    shareButtonText: {
      color:
        theme.colors.background === '#ffffff'
          ? theme.colors.textOnPrimary
          : '#082422',
      fontSize: theme.fontSizes?.lg || 16,
      fontFamily: theme.fontFamilies?.bold,
      marginLeft: 8,
    },
    shareButtonIcon: {
      width: 20,
      height: 20,
      tintColor:
        theme.colors.background === '#ffffff'
          ? theme.colors.textOnPrimary
          : '#082422',
    },
    buttonIcon: {
      width: 20,
      height: 20,
      tintColor: theme.colors.textOnPrimary,
    },
    copyIcon: {
      width: 16,
      height: 16,
      tintColor: theme.colors.text, // Use text color for better visibility in dark mode
    },
  });
  return (
    <AppModal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <GlassModalOverlay style={styles.modalContainer}>
        <SafeAreaView
          style={styles.receiveSafeArea}
          edges={['top', 'bottom', 'left', 'right']}>
          <ScrollView
            style={styles.receiveScroll}
            contentContainerStyle={[
              styles.scrollContent,
              {paddingBottom: Math.max(insets.bottom, 12)},
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <View style={styles.titleContainer}>
                  <Image
                    source={require('../assets/bitcoin-logo.png')}
                    style={styles.bitcoinLogo}
                  />
                  <AppText style={styles.title}>Receive Bitcoin</AppText>
                </View>
                <AppPressable
                  onPress={() => {
                    onClose();
                  }}
                  style={styles.closeButton}
                  collapsable={false}
                  hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
                  accessibilityRole="button"
                  accessibilityLabel="Close receive"
                  android_ripple={{color: 'rgba(0,0,0,0.1)'}}>
                  <Text style={styles.closeButtonText}>✖️</Text>
                </AppPressable>
              </View>
              <View style={styles.networkBadge}>
                <AppText style={styles.networkText}>
                  {capitalize(network)} • {formatAddressType(addressType)}
                </AppText>
              </View>
              {receivePathInfo && (
                <View style={styles.pathChip}>
                  <AppText style={styles.pathChipText} tone="muted">
                    {pathChain === 'change' ? 'Change' : 'Receive'} #
                    {receivePathInfo.index}:{' '}
                    <AppText style={styles.pathChipPathText} tone="muted">
                      {receivePathInfo.path}
                    </AppText>
                  </AppText>
                </View>
              )}
              <StaticQRCode
                value={address}
                size={qrSize}
                copyContent={address}
                toastMessage="Address copied to clipboard"
                getRef={ref => (qrRef.current = ref)}
                style={[styles.qrContainer, styles.noPadding]}
              />
              <View style={styles.addressContainer}>
                <View style={styles.addressTouchable}>
                  <View style={styles.addressTextContainer}>
                    <AppText
                      style={styles.addressTextInteractive}
                      selectable
                      textBreakStrategy="simple"
                      accessibilityLabel={`Receive address ${address}`}>
                      {address}
                    </AppText>
                  </View>
                  {isCopied && (
                    <View style={styles.copyFeedback} pointerEvents="none">
                      <Image
                        source={require('../assets/check-icon.png')}
                        style={[styles.buttonIcon, styles.copyIcon]}
                        resizeMode="contain"
                      />
                      <AppText style={styles.copyFeedbackText}>Copied!</AppText>
                    </View>
                  )}
                </View>
                <AppPressable
                  style={styles.explorerButton}
                  onPress={openExplorer}
                  accessibilityRole="link"
                  accessibilityLabel="View address in explorer"
                  android_ripple={{color: 'rgba(0,0,0,0.1)'}}>
                  <AppText style={styles.explorerButtonText}>
                    View in explorer
                  </AppText>
                </AppPressable>
                <View style={styles.buttonContainer}>
                  <AppPressable
                    style={styles.actionButton}
                    onPress={() => {
                      copyToClipboard();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Copy address"
                    android_ripple={{color: 'rgba(0,0,0,0.1)'}}>
                    <Image
                      source={require('../assets/paste-icon.png')}
                      style={styles.buttonIcon}
                      resizeMode="contain"
                    />
                    <AppText style={styles.actionButtonText} tone="onPrimary">
                      Copy
                    </AppText>
                  </AppPressable>
                  <AppPressable
                    style={[
                      styles.actionButton,
                      {backgroundColor: theme.colors.secondary},
                    ]}
                    onPress={() => {
                      shareQRCode();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Share address"
                    android_ripple={{color: 'rgba(0,0,0,0.1)'}}>
                    <Image
                      source={require('../assets/share-icon.png')}
                      style={styles.shareButtonIcon}
                      resizeMode="contain"
                    />
                    <AppText style={styles.shareButtonText}>Share</AppText>
                  </AppPressable>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </GlassModalOverlay>
    </AppModal>
  );
};
export default ReceiveModal;
