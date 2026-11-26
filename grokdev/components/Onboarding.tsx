import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
  Image,
  type ImageSourcePropType,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  withTiming,
  Easing,
  runOnJS,
  type SharedValue,
} from 'react-native-reanimated';
import { Colors, Font, Radius, Spacing } from '../constants/theme';

const GROK_LOGO = require('../assets/Grok-trans.png');

const { width, height } = Dimensions.get('window');
const ARTWORK_SIZE = Math.min(width - Spacing.xxl * 2, height * 0.36);

interface OnboardingSlide {
  badge: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
}

const SLIDES: OnboardingSlide[] = [
  {
    badge: 'MOBILE IDE',
    title: 'Code anywhere',
    description:
      'Browse, edit, and search your GitHub repositories with full syntax highlighting in your pocket.',
    image: require('../assets/onboarding/step1.png'),
  },
  {
    badge: 'AI AGENT',
    title: 'Beyond chat',
    description:
      'An autonomous agent that reads your entire codebase, writes features, and hunts down bugs.',
    image: require('../assets/onboarding/step2.png'),
  },
  {
    badge: 'SHIP FASTER',
    title: 'Commit with confidence',
    description:
      'Review clean diffs and push directly to any branch on GitHub in seconds.',
    image: require('../assets/onboarding/step3.png'),
  },
];

const Slide = ({
  slide,
  index,
  scrollX,
}: {
  slide: OnboardingSlide;
  index: number;
  scrollX: SharedValue<number>;
}) => {
  const artworkStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0.25, 1, 0.25], Extrapolate.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.9, 1, 0.9], Extrapolate.CLAMP);
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolate.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [24, 0, -24], Extrapolate.CLAMP);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View style={styles.slideContainer}>
      <Animated.View style={[styles.artworkWrapper, artworkStyle]}>
        <Image source={slide.image} style={styles.artwork} resizeMode="cover" />
      </Animated.View>

      <Animated.View style={[styles.content, textStyle]}>
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>{slide.badge}</Text>
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </Animated.View>
    </View>
  );
};

const PaginationDot = ({
  index,
  scrollX,
}: {
  index: number;
  scrollX: SharedValue<number>;
}) => {
  const dotStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const dotWidth = interpolate(scrollX.value, inputRange, [8, 28, 8], Extrapolate.CLAMP);
    const dotOpacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolate.CLAMP);
    return {
      width: dotWidth,
      opacity: dotOpacity,
      backgroundColor: Colors.accent,
    };
  });

  return <Animated.View style={[styles.dot, dotStyle]} />;
};

export default function Onboarding({
  visible,
  onFinish,
}: {
  visible: boolean;
  onFinish: () => void;
}) {
  const scrollX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scrollViewRef = useRef<Animated.ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.max(0, Math.min(SLIDES.length - 1, idx)));
  };

  const handleFinish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    opacity.value = withTiming(
      0,
      { duration: 350, easing: Easing.in(Easing.quad) },
      () => {
        runOnJS(onFinish)();
      }
    );
  };

  const nextSlide = () => {
    const nextIndex = activeIndex + 1;
    if (nextIndex < SLIDES.length) {
      scrollViewRef.current?.scrollTo({ x: nextIndex * width, animated: true });
      setActiveIndex(nextIndex);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      handleFinish();
    }
  };

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!visible) return null;

  const isLastSlide = activeIndex >= SLIDES.length - 1;

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Image source={GROK_LOGO} style={styles.headerLogo} resizeMode="contain" />
          <TouchableOpacity onPress={handleFinish} hitSlop={12}>
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        </View>

        <Animated.ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={scrollHandler}
          onMomentumScrollEnd={handleMomentumEnd}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {SLIDES.map((slide, index) => (
            <Slide key={index} slide={slide} index={index} scrollX={scrollX} />
          ))}
        </Animated.ScrollView>

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {SLIDES.map((_, i) => (
              <PaginationDot key={i} index={i} scrollX={scrollX} />
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={nextSlide} activeOpacity={0.88}>
            <View style={styles.buttonInner}>
              <Text style={styles.buttonText}>
                {isLastSlide ? 'GET STARTED' : 'CONTINUE'}
              </Text>
              <Ionicons
                name={isLastSlide ? 'sparkles' : 'arrow-forward'}
                size={18}
                color="#fff"
                style={{ marginLeft: Spacing.sm }}
              />
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.background,
    zIndex: 1000,
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    alignItems: 'center',
    zIndex: 10,
  },
  headerLogo: {
    width: 112,
    height: 36,
  },
  skip: {
    color: Colors.textSecondary,
    fontSize: Font.sizeMD,
    fontWeight: '500',
    fontFamily: Font.sans,
  },
  scrollView: {
    flex: 1,
  },
  slideContainer: {
    width,
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  artworkWrapper: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    alignSelf: 'center',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  content: {
    alignItems: 'flex-start',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(79, 140, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(79, 140, 255, 0.25)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    marginBottom: Spacing.md,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  badgeText: {
    color: Colors.accent,
    fontSize: Font.sizeXS,
    fontWeight: '700',
    fontFamily: Font.mono,
    letterSpacing: 1.4,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 34,
    fontWeight: '700',
    fontFamily: Font.sans,
    marginBottom: Spacing.sm,
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: Font.sizeLG,
    lineHeight: 24,
    fontFamily: Font.sans,
  },
  footer: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Platform.OS === 'ios' ? Spacing.md : Spacing.xl,
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
    height: 8,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  button: {
    width: '100%',
    height: 54,
  },
  buttonInner: {
    flex: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: Font.sizeMD,
    fontWeight: '700',
    fontFamily: Font.mono,
    letterSpacing: 1.4,
  },
});
