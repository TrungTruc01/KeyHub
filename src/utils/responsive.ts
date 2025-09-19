import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 12 Pro)
const baseWidth = 390;
const baseHeight = 844;

// Responsive width
export const wp = (percentage: number) => {
  return (SCREEN_WIDTH * percentage) / 100;
};

// Responsive height
export const hp = (percentage: number) => {
  return (SCREEN_HEIGHT * percentage) / 100;
};

// Responsive font size
export const fp = (size: number) => {
  const scale = SCREEN_WIDTH / baseWidth;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Get screen dimensions
export const getScreenDimensions = () => {
  return {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    isSmallScreen: SCREEN_WIDTH < 375,
    isMediumScreen: SCREEN_WIDTH >= 375 && SCREEN_WIDTH < 414,
    isLargeScreen: SCREEN_WIDTH >= 414,
  };
};

// Responsive padding/margin
export const getResponsivePadding = (basePadding: number) => {
  const scale = SCREEN_WIDTH / baseWidth;
  return Math.round(basePadding * scale);
};

// Responsive border radius
export const getResponsiveBorderRadius = (baseRadius: number) => {
  const scale = SCREEN_WIDTH / baseWidth;
  return Math.round(baseRadius * scale);
};
