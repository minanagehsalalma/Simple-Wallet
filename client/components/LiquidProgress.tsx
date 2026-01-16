import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  interpolate,
  useDerivedValue,
} from "react-native-reanimated";
import Svg, { Path, Defs, ClipPath, Circle, G, Rect } from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface LiquidProgressProps {
  percentage: number;
  currentAmount: number;
  targetAmount: number;
  size?: number;
  onCelebrate?: boolean;
}

export function LiquidProgress({
  percentage,
  currentAmount,
  targetAmount,
  size = 220,
  onCelebrate = false,
}: LiquidProgressProps) {
  const { theme, isDark } = useTheme();

  const wavePhase = useSharedValue(0);
  const fillPercent = useSharedValue(0);
  const celebrateScale = useSharedValue(1);

  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);

  useEffect(() => {
    wavePhase.value = withRepeat(
      withTiming(2 * Math.PI, { duration: 2500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  useEffect(() => {
    fillPercent.value = withSpring(clampedPercentage, {
      damping: 15,
      stiffness: 60,
      mass: 1,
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

  const radius = size / 2;
  const strokeWidth = 2;
  const innerSize = size - strokeWidth * 4;
  const innerRadius = innerSize / 2;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const remaining = Math.max(0, targetAmount - currentAmount);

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
                ? "rgba(74, 222, 128, 0.2)"
                : "rgba(34, 197, 94, 0.15)",
              borderWidth: strokeWidth,
            },
          ]}
        />

        <View
          style={[
            styles.innerCircle,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerRadius,
              backgroundColor: isDark
                ? "rgba(34, 197, 94, 0.05)"
                : "rgba(34, 197, 94, 0.04)",
            },
          ]}
        >
          <Svg width={innerSize} height={innerSize} style={StyleSheet.absoluteFill}>
            <Defs>
              <ClipPath id="circleClip">
                <Circle cx={innerRadius} cy={innerRadius} r={innerRadius} />
              </ClipPath>
            </Defs>
            <G clipPath="url(#circleClip)">
              {clampedPercentage > 0 ? (
                <>
                  <WaveFill
                    size={innerSize}
                    wavePhase={wavePhase}
                    fillPercent={fillPercent}
                    color={isDark ? "rgba(74, 222, 128, 0.25)" : "rgba(34, 197, 94, 0.18)"}
                    amplitude={6}
                    frequency={1.2}
                    phaseOffset={0}
                  />
                  <WaveFill
                    size={innerSize}
                    wavePhase={wavePhase}
                    fillPercent={fillPercent}
                    color={isDark ? "rgba(74, 222, 128, 0.4)" : "rgba(34, 197, 94, 0.28)"}
                    amplitude={4}
                    frequency={1.8}
                    phaseOffset={Math.PI / 3}
                  />
                  <WaveFill
                    size={innerSize}
                    wavePhase={wavePhase}
                    fillPercent={fillPercent}
                    color={theme.primary}
                    amplitude={5}
                    frequency={1.5}
                    phaseOffset={Math.PI}
                    opacity={isDark ? 0.7 : 0.6}
                  />
                </>
              ) : null}
            </G>
          </Svg>

          <View style={styles.contentContainer}>
            <PercentageDisplay percentage={clampedPercentage} theme={theme} />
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
            {" "}/ {formatCurrency(targetAmount)}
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

interface WaveFillProps {
  size: number;
  wavePhase: Animated.SharedValue<number>;
  fillPercent: Animated.SharedValue<number>;
  color: string;
  amplitude: number;
  frequency: number;
  phaseOffset: number;
  opacity?: number;
}

function WaveFill({
  size,
  wavePhase,
  fillPercent,
  color,
  amplitude,
  frequency,
  phaseOffset,
  opacity = 1,
}: WaveFillProps) {
  const animatedProps = useAnimatedProps(() => {
    const fillHeight = interpolate(fillPercent.value, [0, 100], [size, 0]);
    const phase = wavePhase.value + phaseOffset;

    let pathData = `M 0 ${fillHeight}`;

    for (let x = 0; x <= size; x += 3) {
      const normalizedX = (x / size) * Math.PI * 2 * frequency;
      const y = fillHeight + Math.sin(normalizedX + phase) * amplitude;
      pathData += ` L ${x} ${y}`;
    }

    pathData += ` L ${size} ${size} L 0 ${size} Z`;

    return {
      d: pathData,
    };
  });

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill={color}
      opacity={opacity}
    />
  );
}

interface PercentageDisplayProps {
  percentage: number;
  theme: any;
}

function PercentageDisplay({ percentage, theme }: PercentageDisplayProps) {
  const displayValue = Math.round(percentage);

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
