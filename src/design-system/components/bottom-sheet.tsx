import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '../haptics';
import { useTheme } from '../theme';
import { Button } from './button';
import { IconButton } from './icon-button';
import { Text } from './text';

export type BottomSheetProps = {
  visible: boolean;
  /** Called when the user dismisses: swipe down, tap outside, close button, Android back. */
  onClose: () => void;
  title?: string;
  /** Short line under the title. */
  subtitle?: string;
  children: ReactNode;
  /** Pinned actions at the bottom, outside the scroll area. */
  footer?: ReactNode;
  /** `fit` hugs the content (up to the max height); `large` opens near full height. */
  detent?: 'fit' | 'large';
  /** Content padding. Turn off for edge-to-edge lists. */
  padded?: boolean;
  /**
   * A secondary header action such as "Limpar". iOS puts it on the left of the title,
   * Android at the end of the title row.
   */
  headerAction?: { label: string; onPress: () => void; disabled?: boolean };
};

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 900;

/**
 * Modal bottom sheet.
 * iOS: UISheetPresentationController look: grabber, centered title, round close button,
 * grouped background, critically damped spring.
 * Android: Material 3 modal bottom sheet: drag handle, 28dp corners, scrim, emphasized easing.
 *
 * Dismiss by dragging the header down, tapping the scrim, the close button, or Android back.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  detent = 'fit',
  padded = true,
  headerAction,
}: BottomSheetProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isIOS = theme.platform === 'ios';
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  const offset = useSharedValue(screenHeight);
  const maxHeight = screenHeight - insets.top - (isIOS ? 10 : 0);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      offset.set(
        reduceMotion
          ? 0
          : isIOS
            ? withSpring(0, { duration: 500, dampingRatio: 1 })
            : withTiming(0, { duration: 400, easing: Easing.bezier(0.05, 0.7, 0.1, 1) })
      );
    } else {
      const done = (finished?: boolean) => {
        'worklet';
        if (finished) scheduleOnRN(setMounted, false);
      };
      offset.set(
        reduceMotion
          ? withTiming(screenHeight, { duration: 0 }, done)
          : withTiming(screenHeight, { duration: 250, easing: Easing.bezier(0.3, 0, 0.8, 0.15) }, done)
      );
    }
  }, [visible, mounted, reduceMotion, isIOS, screenHeight, offset]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => {
      'worklet';
      // Resist upward drags; follow downward drags 1:1.
      offset.set(e.translationY < 0 ? e.translationY * 0.15 : e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > DISMISS_DISTANCE || e.velocityY > DISMISS_VELOCITY) {
        scheduleOnRN(haptics.impact);
        scheduleOnRN(onClose);
      } else {
        offset.set(withSpring(0, { duration: 350, dampingRatio: 1 }));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: Math.max(offset.get(), -12) }] }));
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), [0, screenHeight * 0.6], [1, 0], 'clamp'),
  }));

  if (!mounted) return null;

  const background = isIOS ? colors.background : colors.surface;
  const header = (
    <View style={{ paddingHorizontal: theme.gutter }}>
      {isIOS ? (
        <View style={[styles.iosGrabber, { backgroundColor: colors.textTertiary }]} />
      ) : (
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          hitSlop={12}
          style={styles.mdHandleHit}>
          <View style={[styles.mdHandle, { backgroundColor: colors.textSecondary }]} />
        </Pressable>
      )}
      {(title || isIOS) && (
        <View style={[styles.titleRow, isIOS ? styles.titleRowIOS : styles.titleRowAndroid]}>
          <View style={[styles.titleTexts, isIOS && styles.titleTextsIOS]}>
            {title && (
              <Text variant={isIOS ? 'headline' : 'title2'} align={isIOS ? 'center' : 'left'} accessibilityRole="header" numberOfLines={2}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text variant={isIOS ? 'footnote' : 'subheadline'} color="textSecondary" align={isIOS ? 'center' : 'left'} numberOfLines={2}>
                {subtitle}
              </Text>
            )}
          </View>
          {headerAction && (
            <Button
              title={headerAction.label}
              variant="plain"
              size="sm"
              disabled={headerAction.disabled}
              onPress={headerAction.onPress}
              style={isIOS ? styles.iosLeading : undefined}
            />
          )}
          {isIOS && (
            <IconButton
              icon="close"
              variant="tonal"
              size="sm"
              accessibilityLabel="Fechar"
              onPress={onClose}
              style={styles.iosClose}
            />
          )}
        </View>
      )}
    </View>
  );

  return (
    <Modal
      transparent
      visible
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrimStyle]}>
          <Pressable
            style={styles.fill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          />
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              maxHeight,
              height: detent === 'large' ? maxHeight : undefined,
              backgroundColor: background,
              borderTopLeftRadius: theme.radius.sheet,
              borderTopRightRadius: theme.radius.sheet,
            },
            sheetStyle,
          ]}>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>{header}</View>
          </GestureDetector>

          <ScrollView
            style={detent === 'large' ? styles.fill : styles.shrink}
            contentContainerStyle={{
              paddingHorizontal: padded ? theme.gutter : 0,
              paddingTop: theme.space.sm,
              paddingBottom: footer ? theme.space.lg : insets.bottom + theme.space.xxl,
              gap: theme.space.lg,
            }}
            bounces={false}
            keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>

          {footer && (
            <View
              style={[
                styles.footer,
                {
                  paddingHorizontal: theme.gutter,
                  paddingTop: theme.space.md,
                  paddingBottom: insets.bottom + theme.space.md,
                  gap: theme.space.sm,
                  backgroundColor: background,
                  borderTopColor: colors.separator,
                },
              ]}>
              {footer}
            </View>
          )}
          {/* Covers the gap revealed while the spring settles above the resting position. */}
          <View style={[styles.underlap, { backgroundColor: background }]} />
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'visible' },
  iosGrabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 2.5, marginTop: 5 },
  mdHandleHit: { alignSelf: 'center', paddingVertical: 22, paddingHorizontal: 24 },
  mdHandle: { width: 32, height: 4, borderRadius: 2, opacity: 0.4 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  titleRowIOS: { minHeight: 52, paddingTop: 8 },
  titleRowAndroid: { paddingBottom: 8 },
  titleTexts: { flex: 1, gap: 2 },
  titleTextsIOS: { paddingHorizontal: 72 },
  iosClose: { position: 'absolute', right: 0, top: 12 },
  iosLeading: { position: 'absolute', left: 0, top: 11 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth },
  underlap: { position: 'absolute', left: 0, right: 0, bottom: -40, height: 40 },
});
