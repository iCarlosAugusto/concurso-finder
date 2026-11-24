import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '../haptics';
import { useTheme } from '../theme';

export type StepSliderProps = {
  /** Number of stops. The value is an index from 0 to `steps - 1`. */
  steps: number;
  value: number;
  onChange: (index: number) => void;
  accessibilityLabel: string;
  /** What a screen reader says for a stop: "R$ 5 mil". */
  formatValue: (index: number) => string;
};

/**
 * A slider that snaps to fixed stops (salary floors, for example). Each stop clicks with
 * a selection haptic, and screen readers adjust it one stop at a time.
 * iOS: thin gray track, white thumb with a soft shadow.
 * Android: Material 3: ink active track, tonal inactive track, stop dots, ink handle.
 */
export function StepSlider({ steps, value, onChange, accessibilityLabel, formatValue }: StepSliderProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isIOS = theme.platform === 'ios';
  const reduceMotion = useReducedMotion();

  const thumb = isIOS ? 28 : 20;
  const [width, setWidth] = useState(0);
  const usable = Math.max(width - thumb, 1);
  const last = Math.max(steps - 1, 1);

  const x = useSharedValue(0);
  const current = useSharedValue(value);

  useEffect(() => {
    current.set(value);
    const target = (value / last) * usable;
    x.set(reduceMotion ? target : withSpring(target, { duration: 250, dampingRatio: 1 }));
  }, [value, last, usable, reduceMotion, x, current]);

  const pick = (index: number) => {
    haptics.selection();
    onChange(index);
  };

  const moveTo = (pointerX: number) => {
    'worklet';
    const ratio = Math.min(Math.max((pointerX - thumb / 2) / usable, 0), 1);
    const index = Math.round(ratio * last);
    if (index !== current.get()) {
      current.set(index);
      scheduleOnRN(pick, index);
    }
  };

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      'worklet';
      moveTo(e.x);
    },
    onUpdate: (e) => {
      'worklet';
      moveTo(e.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (e) => {
      'worklet';
      moveTo(e.x);
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const activeStyle = useAnimatedStyle(() => ({ width: x.get() }));

  const trackHeight = isIOS ? 4 : 6;

  return (
    <GestureDetector gesture={gesture}>
      <View
        collapsable={false}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: formatValue(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'increment' && value < steps - 1) pick(value + 1);
          if (e.nativeEvent.actionName === 'decrement' && value > 0) pick(value - 1);
        }}
        style={[styles.container, { height: Math.max(theme.minTouch, thumb + 8) }]}>
        <View
          style={[
            styles.track,
            {
              left: thumb / 2,
              right: thumb / 2,
              height: trackHeight,
              marginTop: -trackHeight / 2,
              borderRadius: trackHeight / 2,
              backgroundColor: isIOS ? colors.fillStrong : colors.inkContainer,
            },
          ]}
        />
        {/* Stop marks: where the thumb can land. */}
        {width > 0 &&
          Array.from({ length: steps }, (_, i) => (
            <View
              key={i}
              style={[
                styles.stop,
                {
                  left: thumb / 2 + (i / last) * usable - 2,
                  backgroundColor: i < value ? colors.onInk : isIOS ? colors.textTertiary : colors.ink,
                  opacity: i === value || (isIOS && i < value) ? 0 : 1,
                },
              ]}
            />
          ))}
        <Animated.View
          style={[
            styles.track,
            {
              left: thumb / 2,
              height: trackHeight,
              marginTop: -trackHeight / 2,
              borderRadius: trackHeight / 2,
              backgroundColor: colors.ink,
            },
            activeStyle,
          ]}
        />
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumb,
              height: thumb,
              marginTop: -thumb / 2,
              borderRadius: thumb / 2,
              backgroundColor: isIOS ? '#FFFFFF' : colors.ink,
            },
            isIOS && styles.iosShadow,
            thumbStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center' },
  track: { position: 'absolute', top: '50%' },
  stop: { position: 'absolute', top: '50%', width: 4, height: 4, marginTop: -2, borderRadius: 2, zIndex: 1 },
  thumb: { position: 'absolute', top: '50%', left: 0, zIndex: 2 },
  iosShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
