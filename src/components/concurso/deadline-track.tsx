import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { formatShortDate } from '@/lib/concursos/format';
import type { RegistrationWindow } from '@/lib/concursos/status';

import { Text, useTheme } from '@/design-system';

export type DeadlineTrackProps = {
  window: RegistrationWindow;
  /**
   * `compact`: a thin track with dates, for cards.
   * `full`: the countdown numeral above the track, for detail views.
   */
  variant?: 'compact' | 'full';
};

function countdownCopy(w: RegistrationWindow): { value: string; caption: string } | null {
  if (w.days === null) return null;
  if (w.tone === 'lastDay') return { value: 'Hoje', caption: 'é o último dia para se inscrever' };
  if (w.tone === 'upcoming')
    return { value: String(w.days), caption: w.days === 1 ? 'dia para abrir' : 'dias para abrir' };
  return { value: String(w.days), caption: w.days === 1 ? 'dia para encerrar' : 'dias para encerrar' };
}

/**
 * The registration window: the signature element of the app.
 * A track runs from the opening date to the closing date; the filled part is the time
 * already gone, and the marker is today. The countdown numeral says what matters most:
 * how many days are left.
 */
export function DeadlineTrack({ window: w, variant = 'compact' }: DeadlineTrackProps) {
  const theme = useTheme();
  const c = theme.colors.status[w.tone];
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? w.progress : 0);

  useEffect(() => {
    progress.set(
      reduceMotion
        ? w.progress
        : withTiming(w.progress, { duration: 600, easing: Easing.bezier(0.2, 0, 0, 1) })
    );
  }, [w.progress, reduceMotion, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  const markerStyle = useAnimatedStyle(() => ({ left: `${progress.get() * 100}%` }));

  const trackHeight = variant === 'full' ? 8 : 4;
  const showMarker = w.tone === 'open' || w.tone === 'closing' || w.tone === 'lastDay';
  const countdown = variant === 'full' ? countdownCopy(w) : null;

  const a11yLabel = countdown ? `${countdown.value} ${countdown.caption}. ${w.detail}` : w.detail;

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={a11yLabel} style={{ gap: theme.space.sm }}>
      {countdown && (
        <View style={styles.countdown}>
          <Text variant="numeral" tint={c.fg}>
            {countdown.value}
          </Text>
          <Text variant="subheadline" color="textSecondary" style={styles.countdownCaption}>
            {countdown.caption}
          </Text>
        </View>
      )}

      {w.ends ? (
        <>
          <View
            style={[
              styles.track,
              { height: trackHeight, borderRadius: trackHeight / 2, backgroundColor: c.bg },
            ]}>
            <Animated.View
              style={[
                styles.fill,
                { borderRadius: trackHeight / 2, backgroundColor: c.solid },
                w.tone === 'closed' ? { width: '100%' } : fillStyle,
              ]}
            />
            {showMarker && (
              <Animated.View
                style={[
                  styles.marker,
                  {
                    width: trackHeight + 8,
                    height: trackHeight + 8,
                    borderRadius: (trackHeight + 8) / 2,
                    marginLeft: -(trackHeight + 8) / 2,
                    top: -4,
                    backgroundColor: c.solid,
                    borderColor: theme.colors.surface,
                  },
                  markerStyle,
                ]}
              />
            )}
          </View>
          <View style={styles.dates}>
            <Text variant="caption" color="textSecondary" tabular>
              {w.starts ? formatShortDate(w.starts) : 'Aberto'}
            </Text>
            <Text variant="caption" color="textSecondary" tabular>
              {formatShortDate(w.ends)}
            </Text>
          </View>
        </>
      ) : (
        <Text variant="footnote" color="textSecondary">
          {w.detail}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  countdown: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  countdownCaption: { flexShrink: 1 },
  track: { width: '100%', overflow: 'visible' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  marker: { position: 'absolute', borderWidth: 2 },
  dates: { flexDirection: 'row', justifyContent: 'space-between' },
});
