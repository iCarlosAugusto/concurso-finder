import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import splashIcon from '@/assets/images/splash-icon.png';
import { Button, Card, Text, haptics, palettes, useTheme } from '@/design-system';
import { APP_INFO } from '@/lib/app-info';
import { useConcursos } from '@/lib/concursos/use-concursos';
import { useFollowing } from '@/lib/following/store';
import { useAlertProfile } from '@/lib/new-concursos/alert-profile';

const MIN_SHOW_MS = 1500;
const MIN_SHOW_REDUCED_MS = 320;
const MAX_WAIT_MS = 2400;

type SplashContextValue = {
  /** True while the violet splash canvas covers the top of the screen (drives light status bar). */
  splashActive: boolean;
  /** Replays the full-screen animated splash (used in the component catalog). */
  replaySplash: () => void;
};

const SplashContext = createContext<SplashContextValue>({
  splashActive: false,
  replaySplash: () => {},
});

export function useSplashScreen(): SplashContextValue {
  return use(SplashContext);
}

/**
 * Coordinates the native-to-JS splash handoff and renders the animated opening screen
 * above the tab navigator while persisted stores and the concursos feed initialize.
 *
 * Platform conventions:
 * - iOS: critically damped springs (`damping: 26–28`) with tactile stamp arrival.
 * - Android: Material 3 emphasized decelerate (`[0.05, 0.7, 0.1, 1]`) and accelerate curves.
 * - Respects OS "Reduce Motion" (`useReducedMotion`).
 */
export function AnimatedSplashProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [splashActive, setSplashActive] = useState(true);
  const [runId, setRunId] = useState(0);

  const replaySplash = useCallback(() => {
    setSplashActive(true);
    setRunId((n) => n + 1);
    setVisible(true);
  }, []);

  const handleExitStart = useCallback(() => {
    setSplashActive(false);
  }, []);

  const handleDone = useCallback(() => {
    setSplashActive(false);
    setVisible(false);
  }, []);

  return (
    <SplashContext value={{ splashActive, replaySplash }}>
      {children}
      {visible && (
        <SplashOverlay
          key={runId}
          isReplay={runId > 0}
          onExitStart={handleExitStart}
          onDone={handleDone}
        />
      )}
    </SplashContext>
  );
}

type SplashOverlayProps = {
  isReplay: boolean;
  onExitStart: () => void;
  onDone: () => void;
};

function SplashOverlay({ isReplay, onExitStart, onDone }: SplashOverlayProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const concursos = useConcursos();
  const following = useFollowing();
  const alertProfile = useAlertProfile();

  const [minElapsed, setMinElapsed] = useState(false);
  const [maxElapsed, setMaxElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);

  const nativeHiddenRef = useRef(false);
  const exitStartedRef = useRef(false);

  const hideNativeSplash = useCallback(() => {
    if (nativeHiddenRef.current) return;
    nativeHiddenRef.current = true;
    SplashScreen.hide();
  }, []);

  // Palette derived strictly from design-system brand & status tokens.
  const lightTokens = palettes[theme.platform].light;
  const darkTokens = palettes[theme.platform].dark;
  const canvasColor = theme.scheme === 'dark' ? darkTokens.onInk : lightTokens.ink;
  const paperWhite = lightTokens.onInk;
  const lavenderSoft = lightTokens.inkContainer;
  const lavenderAccent = darkTokens.ink;
  const openGlow = darkTokens.status.open.fg;
  const openCore = darkTokens.status.open.solid;

  // Shared values for the multi-stage choreography.
  const veilOpacity = useSharedValue(1);
  const heroLiftY = useSharedValue(0);
  const heroExitScale = useSharedValue(1);

  const ambientScale = useSharedValue(reduceMotion ? 1 : 0.9);
  const ambientOpacity = useSharedValue(reduceMotion ? 1 : 0);

  const iconScale = useSharedValue(reduceMotion ? 1 : 1.08);
  const iconFloatY = useSharedValue(0);
  const rippleScale = useSharedValue(0.76);
  const rippleOpacity = useSharedValue(0);

  const sealRotate = useSharedValue(reduceMotion ? 0 : -20);
  const sealScale = useSharedValue(reduceMotion ? 1 : 0.86);
  const sealOpacity = useSharedValue(reduceMotion ? 1 : 0);

  const stampOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const stampScale = useSharedValue(reduceMotion ? 1 : 1.16);
  const stampRotate = useSharedValue(reduceMotion ? -2 : -6);

  const titleOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const titleY = useSharedValue(reduceMotion ? 0 : 14);
  const taglineOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const taglineY = useSharedValue(reduceMotion ? 0 : 12);

  const trackBlockOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const trackBlockY = useSharedValue(reduceMotion ? 0 : 10);
  const trackProgress = useSharedValue(reduceMotion ? 0.78 : 0.06);
  const liveDotPulse = useSharedValue(1);

  // Fallback to ensure native splash hides even if layout event was coalesced.
  useEffect(() => {
    const fallback = setTimeout(hideNativeSplash, 400);
    return () => clearTimeout(fallback);
  }, [hideNativeSplash]);

  // Minimum showcase & maximum wait timers.
  useEffect(() => {
    const minDuration = reduceMotion ? MIN_SHOW_REDUCED_MS : MIN_SHOW_MS;
    const minTimer = setTimeout(() => setMinElapsed(true), minDuration);
    const maxTimer = setTimeout(() => setMaxElapsed(true), reduceMotion ? 500 : MAX_WAIT_MS);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, [reduceMotion]);

  // Entrance choreography.
  useEffect(() => {
    if (reduceMotion) return;

    const enterEase = Easing.bezier(0.05, 0.7, 0.1, 1);
    const standardEase = Easing.bezier(0.2, 0, 0, 1);

    const settle = (toValue: number, delayMs = 0) => {
      const anim = isIOS
        ? withSpring(toValue, { damping: 28, stiffness: 300, mass: 0.9 })
        : withTiming(toValue, { duration: 420, easing: enterEase });
      return delayMs > 0 ? withDelay(delayMs, anim) : anim;
    };

    // 1. Ambient watermark rings breathe in.
    ambientOpacity.set(withTiming(1, { duration: 600, easing: standardEase }));
    ambientScale.set(withTiming(1, { duration: 900, easing: enterEase }));

    // 2. Brand emblem settles with a tactile stamp spring + ink shockwave ripples outward.
    iconScale.set(
      isIOS
        ? withSpring(1, { damping: 20, stiffness: 320, mass: 0.85 })
        : withTiming(1, { duration: 380, easing: enterEase })
    );
    iconFloatY.set(
      withDelay(
        380,
        withRepeat(
          withSequence(
            withTiming(-4, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          false
        )
      )
    );
    rippleOpacity.set(
      withDelay(
        50,
        withSequence(
          withTiming(0.5, { duration: 90 }),
          withTiming(0, { duration: 720, easing: Easing.out(Easing.cubic) })
        )
      )
    );
    rippleScale.set(
      withDelay(50, withTiming(1.55, { duration: 810, easing: Easing.out(Easing.cubic) }))
    );

    // 3. Official concentric gazette seal rotates & locks around the emblem.
    sealOpacity.set(withDelay(80, withTiming(1, { duration: 380, easing: standardEase })));
    sealScale.set(settle(1, 80));
    sealRotate.set(settle(0, 80));

    // 4. Tilted rubber-stamp eyebrow pill lands.
    stampOpacity.set(withDelay(210, withTiming(1, { duration: 220, easing: standardEase })));
    stampScale.set(settle(1, 210));
    stampRotate.set(settle(-2, 210));

    // 5. Wordmark and tagline glide up.
    titleOpacity.set(withDelay(300, withTiming(1, { duration: 360, easing: standardEase })));
    titleY.set(settle(0, 300));
    taglineOpacity.set(withDelay(390, withTiming(1, { duration: 360, easing: standardEase })));
    taglineY.set(settle(0, 390));

    // 6. Signature registration deadline track enters and fills smoothly.
    trackBlockOpacity.set(withDelay(460, withTiming(1, { duration: 340, easing: standardEase })));
    trackBlockY.set(settle(0, 460));
    trackProgress.set(
      withDelay(500, withTiming(0.78, { duration: 940, easing: Easing.bezier(0.2, 0, 0, 1) }))
    );
    liveDotPulse.set(
      withRepeat(
        withSequence(
          withTiming(1.4, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      )
    );
  }, [
    ambientOpacity,
    ambientScale,
    iconFloatY,
    iconScale,
    isIOS,
    liveDotPulse,
    reduceMotion,
    rippleOpacity,
    rippleScale,
    sealOpacity,
    sealRotate,
    sealScale,
    stampOpacity,
    stampRotate,
    stampScale,
    taglineOpacity,
    taglineY,
    titleOpacity,
    titleY,
    trackBlockOpacity,
    trackBlockY,
    trackProgress,
  ]);

  const dataReady =
    isReplay || (following.ready && alertProfile.ready && concursos.status !== 'loading');
  const readyToExit = (minElapsed && dataReady) || maxElapsed;

  // Exit choreography: complete the deadline track to 100% and lift the violet veil.
  useEffect(() => {
    if (!readyToExit || exitStartedRef.current) return;
    exitStartedRef.current = true;
    setExiting(true);
    onExitStart();

    const finish = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(onDone);
    };

    if (reduceMotion) {
      trackProgress.set(1);
      veilOpacity.set(withTiming(0, { duration: 200 }, finish));
      return;
    }

    trackProgress.set(withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }));
    heroLiftY.set(
      withDelay(120, withTiming(-14, { duration: 360, easing: Easing.bezier(0.3, 0, 0.8, 0.15) }))
    );
    heroExitScale.set(
      withDelay(120, withTiming(1.03, { duration: 360, easing: Easing.bezier(0.3, 0, 0.8, 0.15) }))
    );
    veilOpacity.set(
      withDelay(
        140,
        withTiming(0, { duration: 340, easing: Easing.out(Easing.cubic) }, finish)
      )
    );
  }, [
    heroExitScale,
    heroLiftY,
    onDone,
    onExitStart,
    readyToExit,
    reduceMotion,
    trackProgress,
    veilOpacity,
  ]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: veilOpacity.get(),
  }));

  const heroLockupStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: heroLiftY.get() }, { scale: heroExitScale.get() }],
  }));

  const ambientStyle = useAnimatedStyle(() => ({
    opacity: ambientOpacity.get(),
    transform: [{ scale: ambientScale.get() }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: rippleOpacity.get(),
    transform: [{ scale: rippleScale.get() }],
  }));

  const sealRingStyle = useAnimatedStyle(() => ({
    opacity: sealOpacity.get(),
    transform: [{ scale: sealScale.get() }, { rotate: `${sealRotate.get()}deg` }],
  }));

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: iconFloatY.get() }, { scale: iconScale.get() }],
  }));

  const stampPillStyle = useAnimatedStyle(() => ({
    opacity: stampOpacity.get(),
    transform: [{ scale: stampScale.get() }, { rotate: `${stampRotate.get()}deg` }],
  }));

  const titleAnimStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.get(),
    transform: [{ translateY: titleY.get() }],
  }));

  const taglineAnimStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.get(),
    transform: [{ translateY: taglineY.get() }],
  }));

  const trackSectionStyle = useAnimatedStyle(() => ({
    opacity: trackBlockOpacity.get(),
    transform: [{ translateY: trackBlockY.get() }],
  }));

  const trackFillStyle = useAnimatedStyle(() => ({
    width: `${trackProgress.get() * 100}%`,
  }));

  const trackMarkerStyle = useAnimatedStyle(() => ({
    left: `${trackProgress.get() * 100}%`,
  }));

  const liveHaloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: liveDotPulse.get() }],
    opacity: 1.55 - liveDotPulse.get(),
  }));

  const statusText =
    concursos.status === 'ready' && concursos.data.length > 0
      ? `${concursos.data.length} editais sincronizados`
      : exiting
        ? 'Pronto para consultar'
        : 'Consultando editais abertos…';

  const taglineSentence =
    APP_INFO.tagline.charAt(0).toUpperCase() + APP_INFO.tagline.slice(1);

  return (
    <Animated.View
      onLayout={hideNativeSplash}
      pointerEvents={exiting ? 'none' : 'auto'}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${APP_INFO.name}. ${statusText}`}
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { backgroundColor: canvasColor },
        containerAnimStyle,
      ]}>
      {/* Subtle embossed official-gazette concentric watermarks */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.ambientWrap, ambientStyle]}>
        <View style={[styles.ambientOuter, { borderColor: 'rgba(233, 227, 255, 0.05)' }]} />
        <View style={[styles.ambientMid, { borderColor: 'rgba(233, 227, 255, 0.08)' }]} />
        <View style={[styles.ambientGlow, { backgroundColor: 'rgba(187, 169, 255, 0.09)' }]} />
      </Animated.View>

      {/* Main centered brand lockup */}
      <Animated.View
        style={[
          styles.centerStage,
          { paddingHorizontal: theme.gutter + theme.space.md },
          heroLockupStyle,
        ]}>
        {/* Emblem stage: rotary official stamp rings + central edital & countdown loupe */}
        <View style={styles.emblemStage}>
          <Animated.View
            style={[
              styles.inkRipple,
              { borderColor: lavenderSoft },
              rippleStyle,
            ]}
          />

          <Animated.View style={[styles.sealOuterRing, sealRingStyle]}>
            <View style={[styles.sealInnerDashed, { borderColor: 'rgba(233, 227, 255, 0.3)' }]} />
            <View style={[styles.cardinalDot, styles.dotTop, { backgroundColor: lavenderAccent }]} />
            <View style={[styles.cardinalDot, styles.dotBottom, { backgroundColor: lavenderAccent }]} />
            <View style={[styles.cardinalDot, styles.dotLeft, { backgroundColor: lavenderAccent }]} />
            <View style={[styles.cardinalDot, styles.dotRight, { backgroundColor: lavenderAccent }]} />
          </Animated.View>

          <Animated.View style={[styles.heroIconWrap, iconAnimStyle]}>
            <Image source={splashIcon} contentFit="contain" style={styles.heroIcon} />
          </Animated.View>
        </View>

        {/* Tilted rubber-stamp pill ("tinta de carimbo" signature) */}
        <Animated.View
          style={[
            styles.stampPill,
            {
              borderRadius: theme.radius.sm,
              borderColor: 'rgba(233, 227, 255, 0.48)',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              paddingHorizontal: theme.space.md,
              paddingVertical: theme.space.xs,
              marginTop: theme.space.md,
            },
            stampPillStyle,
          ]}>
          <Text variant="label" tint={lavenderSoft}>
            Diários oficiais · Brasil
          </Text>
        </Animated.View>

        {/* App name & value proposition */}
        <View style={{ gap: theme.space.xs, marginTop: theme.space.md, alignItems: 'center' }}>
          <Animated.View style={titleAnimStyle}>
            <Text variant="largeTitle" weight="bold" tint={paperWhite} align="center">
              {APP_INFO.name}
            </Text>
          </Animated.View>
          <Animated.View style={taglineAnimStyle}>
            <Text variant="callout" tint="rgba(233, 227, 255, 0.86)" align="center">
              {taglineSentence}
            </Text>
          </Animated.View>
        </View>
      </Animated.View>

      {/* Bottom signature element: live registration window track */}
      <Animated.View
        style={[
          styles.bottomTrackWrap,
          {
            paddingBottom: Math.max(insets.bottom, theme.space.lg) + theme.space.xxl,
            paddingHorizontal: theme.gutter,
          },
          trackSectionStyle,
        ]}>
        <View style={styles.trackBox}>
          <View style={styles.liveRow}>
            <View style={styles.liveDotBox}>
              <Animated.View
                style={[styles.liveDotHalo, { backgroundColor: openGlow }, liveHaloStyle]}
              />
              <View style={[styles.liveDot, { backgroundColor: openGlow }]} />
            </View>
            <Text variant="footnote" weight="medium" tint={lavenderSoft} tabular numberOfLines={1}>
              {statusText}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <Animated.View
              style={[styles.progressFill, { backgroundColor: openGlow }, trackFillStyle]}
            />
            <Animated.View
              style={[
                styles.progressMarker,
                { backgroundColor: openCore, borderColor: paperWhite },
                trackMarkerStyle,
              ]}
            />
          </View>

          <View style={styles.trackDates}>
            <Text variant="caption" tint="rgba(233, 227, 255, 0.62)" tabular>
              Abertura
            </Text>
            <Text variant="caption" tint="rgba(233, 227, 255, 0.62)" tabular>
              Prazo final
            </Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Interactive preview card for the Componentes catalog screen so designers and developers
 * can inspect the splash aesthetic and replay the full-screen opening animation anytime.
 */
export function SplashPreviewCard() {
  const theme = useTheme();
  const { replaySplash } = useSplashScreen();
  const lightTokens = palettes[theme.platform].light;
  const darkTokens = palettes[theme.platform].dark;
  const previewBg = theme.scheme === 'dark' ? darkTokens.onInk : lightTokens.ink;

  return (
    <Card
      style={{
        backgroundColor: previewBg,
        padding: theme.space.xl,
        gap: theme.space.md,
        alignItems: 'center',
        overflow: 'hidden',
      }}>
      <Image source={splashIcon} contentFit="contain" style={styles.previewIcon} />

      <View
        style={[
          styles.stampPill,
          {
            borderRadius: theme.radius.sm,
            borderColor: 'rgba(233, 227, 255, 0.45)',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            paddingHorizontal: theme.space.md,
            paddingVertical: theme.space.xs,
            transform: [{ rotate: '-2deg' }],
          },
        ]}>
        <Text variant="label" tint={lightTokens.inkContainer}>
          Diários oficiais · Brasil
        </Text>
      </View>

      <View style={{ gap: theme.space.xxs, alignItems: 'center' }}>
        <Text variant="title2" weight="bold" tint={lightTokens.onInk} align="center">
          {APP_INFO.name}
        </Text>
        <Text variant="footnote" tint="rgba(233, 227, 255, 0.82)" align="center">
          Selo em tinta de carimbo + trilha da janela de inscrição
        </Text>
      </View>

      <Button
        title="Reproduzir abertura"
        icon="sparkle"
        variant="tonal"
        onPress={() => {
          haptics.impact();
          replaySplash();
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  ambientWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ambientOuter: {
    position: 'absolute',
    width: 480,
    height: 480,
    borderRadius: 240,
    borderWidth: 1,
  },
  ambientMid: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
  },
  ambientGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  emblemStage: {
    width: 196,
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inkRipple: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
  },
  sealOuterRing: {
    position: 'absolute',
    width: 188,
    height: 188,
    borderRadius: 94,
    borderWidth: 1.25,
    borderColor: 'rgba(233, 227, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealInnerDashed: {
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  cardinalDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    opacity: 0.78,
  },
  dotTop: { top: -3 },
  dotBottom: { bottom: -3 },
  dotLeft: { left: -3 },
  dotRight: { right: -3 },
  heroIconWrap: {
    width: 156,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    width: 156,
    height: 156,
  },
  previewIcon: {
    width: 88,
    height: 88,
  },
  stampPill: {
    borderWidth: 1.25,
  },
  bottomTrackWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  trackBox: {
    width: 244,
    gap: 8,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  liveDotBox: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDotHalo: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'visible',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 3,
  },
  progressMarker: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    top: -4,
    borderWidth: 2.5,
  },
  trackDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
