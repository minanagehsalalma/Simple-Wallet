import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export interface Transaction {
  id: string;
  amount: number;
  note: string;
  createdAt: Date;
}

interface TransactionItemProps {
  transaction: Transaction;
  onDelete?: (id: string) => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TransactionItem({
  transaction,
  onDelete,
  index,
}: TransactionItemProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatAmount = (amount: number) => {
    const prefix = amount >= 0 ? "+" : "";
    return `${prefix}$${Math.abs(amount).toFixed(2)}`;
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete?.(transaction.id);
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      entering={FadeIn.delay(index * 50).duration(300)}
      layout={Layout.springify()}
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? "rgba(255, 255, 255, 0.03)"
            : "rgba(0, 0, 0, 0.02)",
        },
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.accentBar,
          { backgroundColor: theme.primary },
        ]}
      />

      <View style={styles.content}>
        <View style={styles.leftSection}>
          <ThemedText type="body" style={styles.note} numberOfLines={1}>
            {transaction.note || "Deposit"}
          </ThemedText>
          <ThemedText
            type="small"
            style={[styles.time, { color: theme.textSecondary }]}
          >
            {formatTime(transaction.createdAt)}
          </ThemedText>
        </View>

        <View style={styles.rightSection}>
          <ThemedText
            type="body"
            style={[styles.amount, { color: theme.success }]}
          >
            {formatAmount(transaction.amount)}
          </ThemedText>

          {onDelete ? (
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [
                styles.deleteButton,
                {
                  backgroundColor: pressed
                    ? isDark
                      ? "rgba(239, 68, 68, 0.2)"
                      : "rgba(239, 68, 68, 0.1)"
                    : "transparent",
                },
              ]}
              hitSlop={8}
            >
              <Feather name="trash-2" size={16} color={theme.error} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </AnimatedPressable>
  );
}

interface TransactionGroupProps {
  title: string;
  subtotal: number;
  children: React.ReactNode;
}

export function TransactionGroup({
  title,
  subtotal,
  children,
}: TransactionGroupProps) {
  const { theme } = useTheme();

  const formatSubtotal = (amount: number) => {
    return `+$${amount.toFixed(2)}`;
  };

  return (
    <View style={styles.groupContainer}>
      <View style={styles.groupHeader}>
        <ThemedText
          type="small"
          style={[styles.groupTitle, { color: theme.textSecondary }]}
        >
          {title.toUpperCase()}
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.groupSubtotal, { color: theme.success }]}
        >
          {formatSubtotal(subtotal)}
        </ThemedText>
      </View>
      <View style={styles.groupItems}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
    overflow: "hidden",
  },
  accentBar: {
    width: 3,
    borderTopLeftRadius: BorderRadius.sm,
    borderBottomLeftRadius: BorderRadius.sm,
  },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  leftSection: {
    flex: 1,
    marginRight: Spacing.md,
  },
  note: {
    fontWeight: "500",
  },
  time: {
    marginTop: 2,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  amount: {
    fontWeight: "600",
    marginRight: Spacing.sm,
  },
  deleteButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  groupContainer: {
    marginBottom: Spacing.lg,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  groupTitle: {
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  groupSubtotal: {
    fontWeight: "600",
  },
  groupItems: {},
});
