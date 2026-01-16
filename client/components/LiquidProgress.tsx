import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  interpolate,
  useDerivedValue,
} from "react-native-reanimated";
import Svg, { Path, Defs, ClipPath, Circle, G } from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface LiquidProgressProps {
  percentage: number;
  currentAmount: number;
  targetAmount: number;
  size?: number;
  onCelebrate?: boolean;
}

const WAVE_HEIGHT = 8;
const WAVE_AMPLITUDE = 6;

export function LiquidProgress({
  percentage,
  currentAmount,
  targetAmount,
  size = 220,
  onCelebrate = false,
}: LiquidProgressProps) {
  const { theme, isDark } = useTheme();

  const waveOffset = useSharedValue(0);
  const fillHeight = useSharedValue(0);
  const celebrateScale = useSharedValue(1);
  const displayPercentage = useSharedValue(0);

  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);

  useEffect(() => {
    waveOffset.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  useEffect(() => {
    fillHeight.value = withSpring(clampedPercentage, {
      damping: 20,
      stiffness: 90,
      mass: 1,
    });
    displayPercentage.value = withSpring(clampedPercentage, {
      damping: 20,
      stiffness: 90,
    });
  }, [clampedPercentage]);

  useEffect(() => {
    if (onCelebrate) {
      celebrateScale.value = withSequence(
        withSpring(1.05, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 12, stiffness: 150 })
      );
    }
  }, [onCelebrate]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: celebrateScale.value }],
  }));

  const derivedFillHeight = useDerivedValue(() => {
    return interpolate(fillHeight.value, [0, 100], [size, 0]);
  });

  const animatedPercentage = useDerivedValue(() => {
    return Math.round(displayPercentage.value);
  });

  const radius = size / 2;
  const strokeWidth = 3;
  const innerRadius = radius - strokeWidth * 2;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const remaining = targetAmount - currentAmount;

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      <View style={[styles.circleContainer, { width: size, height: size }]}>
        <View
          style={[
            styles.outerRing,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: isDark
                ? "rgba(74, 222, 128, 0.15)"
                : "rgba(34, 197, 94, 0.12)",
            },
          ]}
        />

        <View
          style={[
            styles.innerCircle,
            {
              width: size - strokeWidth * 4,
              height: size - strokeWidth * 4,
              borderRadius: (size - strokeWidth * 4) / 2,
              backgroundColor: isDark
                ? "rgba(34, 197, 94, 0.08)"
                : "rgba(34, 197, 94, 0.06)",
            },
          ]}
        >
          <Svg
            width={size - strokeWidth * 4}
            height={size - strokeWidth * 4}
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <ClipPath id="circleClip">
                <Circle
                  cx={(size - strokeWidth * 4) / 2}
                  cy={(size - strokeWidth * 4) / 2}
                  r={innerRadius - strokeWidth}
                />
              </ClipPath>
            </Defs>
            <G clipPath="url(#circleClip)">
              <AnimatedWave
                size={size - strokeWidth * 4}
                waveOffset={waveOffset}
                fillHeight={derivedFillHeight}
                color={isDark ? "rgba(74, 222, 128, 0.35)" : "rgba(34, 197, 94, 0.25)"}
                amplitude={WAVE_AMPLITUDE}
                frequency={1.5}
                phase={0}
              />
              <AnimatedWave
                size={size - strokeWidth * 4}
                waveOffset={waveOffset}
                fillHeight={derivedFillHeight}
                color={isDark ? "rgba(74, 222, 128, 0.5)" : "rgba(34, 197, 94, 0.35)"}
                amplitude={WAVE_AMPLITUDE * 0.8}
                frequency={2}
                phase={Math.PI / 2}
              />
              <AnimatedWave
                size={size - strokeWidth * 4}
                waveOffset={waveOffset}
                fillHeight={derivedFillHeight}
                color={theme.primary}
                amplitude={WAVE_AMPLITUDE * 0.6}
                frequency={2.5}
                phase={Math.PI}
                opacity={0.7}
              />
            </G>
          </Svg>

          <View style={styles.contentContainer}>
            <AnimatedPercentageText
              percentage={animatedPercentage}
              theme={theme}
            />
          </View>
        </View>
      </View>

      <View style={styles.amountContainer}>
        <View style={styles.amountRow}>
          <ThemedText type="h3" style={styles.currentAmount}>
            {formatCurrency(currentAmount)}
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.targetAmount, { color: theme.textSecondary }]}
          >
            {" "}
            / {formatCurrency(targetAmount)}
          </ThemedText>
        </View>
        <ThemedText
          type="small"
          style={[styles.remainingText, { color: theme.textSecondary }]}
        >
          {formatCurrency(remaining)} to go
        </ThemedText>
      </View>
    </Animated.View>
  );
}

interface AnimatedWaveProps {
  size: number;
  waveOffset: Animated.SharedValue<number>;
  fillHeight: Animated.SharedValue<number>;
  color: string;
  amplitude: number;
  frequency: number;
  phase: number;
  opacity?: number;
}

function AnimatedWave({
  size,
  waveOffset,
  fillHeight,
  color,
  amplitude,
  frequency,
  phase,
  opacity = 1,
}: AnimatedWaveProps) {
  const animatedProps = useAnimatedStyle(() => {
    const offset = waveOffset.value * Math.PI * 2;
    const baseY = fillHeight.value;

    let d = `M 0 ${baseY}`;

    for (let x = 0; x <= size; x += 2) {
      const y =
        baseY +
        Math.sin((x / size) * Math.PI * 2 * frequency + offset + phase) *
          amplitude;
      d += ` L ${x} ${y}`;
    }

    d += ` L ${size} ${size} L 0 ${size} Z`;

    return { d };
  });

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill={color}
      opacity={opacity}
    />
  );
}

interface AnimatedPercentageTextProps {
  percentage: Animated.SharedValue<number>;
  theme: any;
}

function AnimatedPercentageText({
  percentage,
  theme,
}: AnimatedPercentageTextProps) {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(
            percentage.value % 1,
            [0, 0.5, 1],
            [1, 1.02, 1]
          ),
        },
      ],
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <AnimatedPercentageNumber percentage={percentage} theme={theme} />
    </Animated.View>
  );
}

function AnimatedPercentageNumber({
  percentage,
  theme,
}: {
  percentage: Animated.SharedValue<number>;
  theme: any;
}) {
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setDisplayValue(Math.round(percentage.value));
    }, 16);
    return () => clearInterval(interval);
  }, [percentage]);

  return (
    <ThemedText type="h1" style={[styles.percentageText, { color: theme.text }]}>
      {displayValue}%
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  circleContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  outerRing: {
    position: "absolute",
    borderWidth: 3,
  },
  innerCircle: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  contentContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  percentageText: {
    fontSize: 48,
    fontWeight: "700",
    letterSpacing: -1,
  },
  amountContainer: {
    alignItems: "center",
    marginTop: Spacing.xl,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  currentAmount: {
    fontWeight: "700",
  },
  targetAmount: {
    fontWeight: "400",
  },
  remainingText: {
    marginTop: Spacing.xs,
  },
});
