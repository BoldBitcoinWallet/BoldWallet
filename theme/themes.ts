/**
 * Theme Definitions
 * Light and dark theme color palettes and styling
 */
import type {Theme} from './types';
/**
 * Shared font sizes across themes
 * These sizes are consistent across iOS and Android to ensure visual parity.
 * Always use theme.fontSizes?.X || fallback pattern in components.
 */
const fontSizes = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 15,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  // Legacy support
  small: 12,
  medium: 14,
  large: 16,
  extraLarge: 18,
};
// Shared font weights across themes
const fontWeights = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};
/**
 * Shared font families across themes - Inter + JetBrains Mono for professional Bitcoin wallet
 * 
 * IMPORTANT: These fonts are used on BOTH iOS and Android for consistency.
 * Inter fonts embed weight in the family name (Inter-Regular, Inter-Medium, Inter-SemiBold).
 * 
 * CRITICAL: Never use fontWeight property with these font families.
 * Use the appropriate family directly: regular (400), medium (500), or bold (600/700).
 * 
 * This ensures identical appearance across iOS and Android platforms.
 */
const fontFamilies = {
  regular: 'Inter-Regular',      // Weight 400 - Body text, labels
  medium: 'Inter-Medium',         // Weight 500 - Buttons, emphasized text
  bold: 'Inter-SemiBold',         // Weight 600 - Headers, important CTAs
  monospace: 'JetBrainsMono-Regular',      // Weight 400 - Bitcoin addresses, hashes
  monospaceMedium: 'JetBrainsMono-Medium', // Weight 500 - Medium monospace
  monospaceBold: 'JetBrainsMono-Bold',     // Weight 700 - Bold monospace
  // Legacy support - maps to new font names
  inter: 'Inter-Regular',
  jetbrainsMono: 'JetBrainsMono-Regular',
  roboto: 'Inter-Regular',
  robotoMono: 'JetBrainsMono-Regular',
};
// Shared spacing across themes
const spacing = {
  small: 8,
  medium: 12,
  large: 20,
  extraLarge: 30,
};
// Shared border radius across themes
const borderRadius = {
  small: 8,
  medium: 10,
  large: 12,
};
/**
 * Light theme - preserves current color palette
 * Exact match to original lightPolished theme
 */
export const lightTheme: Theme = {
  colors: {
    primary: '#1A2B3C',
    subPrimary: '#033e3e',
    secondary: '#344960',
    danger: '#B43237', // Calm negative, 6.08:1 on white
    accent: '#006B60', // Calm teal (extension parity), 6.42:1 on white
    background: '#ffffff',
    text: '#2c3e50',
    textSecondary: '#586778', // Extension muted, 5.79:1 on white
    cardBackground: '#f8f9fa',
    disabled: '#cbd5e1',
    border: '#DCE3EA', // Extension line
    textOnPrimary: '#ffffff',
    sent: '#B45309', // Deepened Bitcoin orange for light surfaces, 5.02:1 on white
    received: '#15803D', // 5.02:1 on white (WCAG AA for amount text)
    buttonText: '#ffffff',
    disabledText: '#777',
    modalBackdrop: 'rgba(0, 0, 0, 0.8)',
    modalBackdropGlass: 'rgba(0, 0, 0, 0.4)',
    lightGray: '#777',
    mediumGray: '#666',
    white: '#fff',
    shadowColor: '#000',
    bitcoinOrange: '#F7931A',
    warning: '#FFA500',
    warningLight: '#FFD700',
    warningAccent: '#FF6B35',
    warningBg: '#FFF3CD', // Light yellow background for warning containers
    warningBorder: '#FFC107', // Amber border for warning containers
    warningText: '#856404', // Dark amber text for warning containers
    success: '#067455', // Extension positive, 5.77:1 on white
    successLight: '#66BB6A',
    skeletonGray: '#e9ecef',
    // Switch component colors - using palette colors
    switchTrackFalse: '#cbd5e1', // Use disabled color from palette
    switchTrackTrue: '#067455', // Use success color from palette
    switchThumb: '#fff', // Use white from palette
    switchIosBackground: '#cbd5e1', // Use disabled color for iOS
    // Overlay colors for glassmorphism effects
    blackOverlay05: 'rgba(0, 0, 0, 0.05)',
    blackOverlay06: 'rgba(0, 0, 0, 0.06)',
    blackOverlay10: 'rgba(0, 0, 0, 0.1)',
    blackOverlay30: 'rgba(0, 0, 0, 0.3)',
    whiteOverlay08: 'rgba(255, 255, 255, 0.08)',
    whiteOverlay10: 'rgba(255, 255, 255, 0.1)',
    whiteOverlay12: 'rgba(255, 255, 255, 0.12)',
    whiteOverlay15: 'rgba(255, 255, 255, 0.15)',
    whiteOverlay18: 'rgba(255, 255, 255, 0.18)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.2)',
    whiteOverlay25: 'rgba(255, 255, 255, 0.25)',
    whiteOverlay30: 'rgba(255, 255, 255, 0.3)',
    primaryOverlay95: 'rgba(26, 43, 60, 0.95)',
    primaryOverlay70: 'rgba(26, 43, 60, 0.7)',
    blackOverlay02: 'rgba(0, 0, 0, 0.02)',
    blackOverlay03: 'rgba(0, 0, 0, 0.03)',
    blackOverlay04: 'rgba(0, 0, 0, 0.04)',
    blackOverlay50: 'rgba(0, 0, 0, 0.5)', // For modal overlays
    // Status color overlays
    receivedOverlay15: 'rgba(46, 204, 113, 0.15)',
    receivedOverlay40: 'rgba(46, 204, 113, 0.4)',
    dangerOverlay15: 'rgba(231, 76, 60, 0.15)',
    dangerOverlay40: 'rgba(231, 76, 60, 0.4)',
  },
  fontSizes,
  fontWeights,
  fontFamilies,
  spacing,
  borderRadius,
  shadow: {
    light: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 2,
    },
  },
};
/**
 * Dark theme - optimized color choices for dark mode
 */
export const darkTheme: Theme = {
  colors: {
    primary: '#3A3A3A', // Warm dark gray
    subPrimary: '#4A4A4A', // Slightly lighter warm gray
    secondary: '#00D2B8', // Teal/green
    danger: '#FF8589', // Extension negative, 8.0:1 on #121212
    accent: '#51E2CB', // Calm teal (extension parity), 11.68:1 on #121212
    background: '#121212', // Material dark background
    text: '#FFFFFF', // White text for better contrast
    textSecondary: '#B0B6BC', // Extension muted, 9.16:1 on #121212
    cardBackground: '#1E1E1E', // Dark card
    disabled: '#424242', // Dark disabled
    border: '#343638', // Extension line
    textOnPrimary: '#FFFFFF', // White on primary
    sent: '#F7931A', // Bitcoin orange, 8.16:1 on #121212
    received: '#66BB6A', // Softer green
    buttonText: '#FFFFFF', // White text
    disabledText: '#757575', // Gray disabled text
    modalBackdrop: 'rgba(0, 0, 0, 0.85)', // Darker backdrop
    modalBackdropGlass: 'rgba(0, 0, 0, 0.5)',
    lightGray: '#757575', // Light gray in dark mode
    mediumGray: '#9E9E9E', // Medium gray
    white: '#FFFFFF', // White
    shadowColor: '#000', // Black shadow
    bitcoinOrange: '#F7931A', // Bitcoin orange (same in both themes)
    warning: '#FFA500', // Orange for warnings
    warningLight: '#FFD700', // Lighter orange
    warningAccent: '#FF6B35', // Accent orange
    warningBg: '#3D2F00', // Dark amber background for warning containers in dark mode
    warningBorder: '#FFA000', // Amber border for warning containers in dark mode
    warningText: '#FFC107', // Amber text for warning containers in dark mode
    success: '#34C759', // iOS success green
    successLight: '#66BB6A', // Lighter success green
    skeletonGray: '#2a2a2a', // Dark gray for skeleton loaders in dark mode
    // Switch component colors - using palette colors
    switchTrackFalse: '#424242', // Use disabled color from palette
    switchTrackTrue: '#34C759', // Use success color from palette
    switchThumb: '#FFFFFF', // Use white from palette
    switchIosBackground: '#424242', // Use disabled color for iOS
    // Overlay colors for glassmorphism effects (same values for dark mode)
    blackOverlay05: 'rgba(0, 0, 0, 0.05)',
    blackOverlay06: 'rgba(0, 0, 0, 0.06)',
    blackOverlay10: 'rgba(0, 0, 0, 0.1)',
    blackOverlay30: 'rgba(0, 0, 0, 0.3)',
    whiteOverlay08: 'rgba(255, 255, 255, 0.08)',
    whiteOverlay10: 'rgba(255, 255, 255, 0.1)',
    whiteOverlay12: 'rgba(255, 255, 255, 0.12)',
    whiteOverlay15: 'rgba(255, 255, 255, 0.15)',
    whiteOverlay18: 'rgba(255, 255, 255, 0.18)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.2)',
    whiteOverlay25: 'rgba(255, 255, 255, 0.25)',
    whiteOverlay30: 'rgba(255, 255, 255, 0.3)',
    primaryOverlay95: 'rgba(26, 43, 60, 0.95)',
    primaryOverlay70: 'rgba(26, 43, 60, 0.7)',
    blackOverlay02: 'rgba(0, 0, 0, 0.02)',
    blackOverlay03: 'rgba(0, 0, 0, 0.03)',
    blackOverlay04: 'rgba(0, 0, 0, 0.04)',
    blackOverlay50: 'rgba(0, 0, 0, 0.5)', // For modal overlays
    // Status color overlays
    receivedOverlay15: 'rgba(46, 204, 113, 0.15)',
    receivedOverlay40: 'rgba(46, 204, 113, 0.4)',
    dangerOverlay15: 'rgba(231, 76, 60, 0.15)',
    dangerOverlay40: 'rgba(231, 76, 60, 0.4)',
  },
  fontSizes,
  fontWeights,
  fontFamilies,
  spacing,
  borderRadius,
  shadow: {
    light: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 1,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.5,
      shadowRadius: 4,
      elevation: 2,
    },
  },
};
/**
 * Legacy themes for backward compatibility
 */
export const themes = {
  lightPolished: lightTheme,
  cryptoVibrant: {
    colors: {
      primary: '#1A2B3C',
      secondary: '#00D2B8',
      accent: '#006B60',
      background: '#FFFFFF',
      text: '#1E293B',
      textSecondary: '#586778',
      cardBackground: '#F5F7FA',
      subPrimary: '#033e3e',
      danger: '#B43237',
      disabled: '#cbd5e1',
      border: '#DCE3EA',
      textOnPrimary: '#ffffff',
      sent: '#B45309',
      received: '#15803D',
      buttonText: '#ffffff',
      disabledText: '#777',
      modalBackdrop: 'rgba(0, 0, 0, 0.8)',
      modalBackdropGlass: 'rgba(0, 0, 0, 0.4)',
      lightGray: '#777',
      mediumGray: '#666',
      white: '#fff',
      shadowColor: '#000',
      bitcoinOrange: '#F7931A',
      warning: '#FFA500',
      warningLight: '#FFD700',
      warningAccent: '#FF6B35',
      warningBg: '#FFF3CD', // Light yellow background for warning containers
      warningBorder: '#FFC107', // Amber border for warning containers
      warningText: '#856404', // Dark amber text for warning containers
      success: '#34C759',
      successLight: '#66BB6A',
      skeletonGray: '#e9ecef',
      // Switch component colors - using palette colors
      switchTrackFalse: '#cbd5e1', // Use disabled color from palette
      switchTrackTrue: '#34C759', // Use success color from palette
      switchThumb: '#fff', // Use white from palette
      switchIosBackground: '#cbd5e1', // Use disabled color for iOS
      // Overlay colors for glassmorphism effects
      blackOverlay05: 'rgba(0, 0, 0, 0.05)',
      blackOverlay06: 'rgba(0, 0, 0, 0.06)',
      blackOverlay10: 'rgba(0, 0, 0, 0.1)',
      blackOverlay30: 'rgba(0, 0, 0, 0.3)',
      whiteOverlay08: 'rgba(255, 255, 255, 0.08)',
      whiteOverlay10: 'rgba(255, 255, 255, 0.1)',
      whiteOverlay12: 'rgba(255, 255, 255, 0.12)',
      whiteOverlay15: 'rgba(255, 255, 255, 0.15)',
      whiteOverlay18: 'rgba(255, 255, 255, 0.18)',
      whiteOverlay20: 'rgba(255, 255, 255, 0.2)',
      whiteOverlay25: 'rgba(255, 255, 255, 0.25)',
      whiteOverlay30: 'rgba(255, 255, 255, 0.3)',
      primaryOverlay95: 'rgba(26, 43, 60, 0.95)',
      primaryOverlay70: 'rgba(26, 43, 60, 0.7)',
    },
    fontSizes,
    fontWeights,
    fontFamilies,
    spacing,
    borderRadius,
    shadow: lightTheme.shadow,
  },
  dark: darkTheme,
};
