import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Modal,
  Platform,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface AddMoneyModalProps {
  visible: boolean;
  onClose: () => void;
  onAddMoney: (amount: number, note: string) => void;
  recentNotes: string[];
  isLoading?: boolean;
}

const QUICK_AMOUNTS = [10, 25, 50, 100];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AddMoneyModal({
  visible,
  onClose,
  onAddMoney,
  recentNotes,
  isLoading = false,
}: AddMoneyModalProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [showRecentNotes, setShowRecentNotes] = useState(false);

  const handleQuickAmount = (value: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAmount(value.toString());
  };

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAddMoney(numAmount, note);
    setAmount("");
    setNote("");
    onClose();
  };

  const handleClose = () => {
    setAmount("");
    setNote("");
    setShowRecentNotes(false);
    onClose();
  };

  const selectRecentNote = (selectedNote: string) => {
    setNote(selectedNote);
    setShowRecentNotes(false);
    Haptics.selectionAsync();
  };

  const isValid = parseFloat(amount) > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={styles.overlay}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

        <Animated.View
          entering={SlideInDown.springify().damping(20)}
          exiting={SlideOutDown.duration(200)}
          style={[
            styles.modalContainer,
            {
              backgroundColor: theme.backgroundRoot,
              paddingBottom: insets.bottom + Spacing.xl,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <ThemedText type="h4" style={styles.title}>
                Add to Savings
              </ThemedText>
              <View style={styles.iconContainer}>
                <Feather name="dollar-sign" size={20} color={theme.primary} />
              </View>
            </View>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [
                styles.closeButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
              hitSlop={12}
            >
              <Feather name="x" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.quickAmountsContainer}>
            {QUICK_AMOUNTS.map((value) => (
              <QuickAmountButton
                key={value}
                value={value}
                isSelected={amount === value.toString()}
                onPress={() => handleQuickAmount(value)}
                theme={theme}
                isDark={isDark}
              />
            ))}
          </View>

          <View style={styles.inputSection}>
            <ThemedText type="small" style={styles.label}>
              Amount
            </ThemedText>
            <View
              style={[
                styles.amountInputContainer,
                {
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(0, 0, 0, 0.03)",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.08)",
                },
              ]}
            >
              <ThemedText
                type="body"
                style={[styles.currencySymbol, { color: theme.textSecondary }]}
              >
                $
              </ThemedText>
              <TextInput
                style={[styles.amountInput, { color: theme.text }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.inputSection}>
            <View style={styles.noteLabelRow}>
              <ThemedText type="small" style={styles.label}>
                Note (optional)
              </ThemedText>
              {recentNotes.length > 0 ? (
                <Pressable
                  onPress={() => setShowRecentNotes(!showRecentNotes)}
                  style={({ pressed }) => [
                    styles.recentButton,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <ThemedText
                    type="small"
                    style={[styles.recentText, { color: theme.primary }]}
                  >
                    Recent
                  </ThemedText>
                  <Feather
                    name={showRecentNotes ? "chevron-up" : "chevron-down"}
                    size={14}
                    color={theme.primary}
                  />
                </Pressable>
              ) : null}
            </View>

            {showRecentNotes && recentNotes.length > 0 ? (
              <Animated.View
                entering={FadeIn.duration(200)}
                style={[
                  styles.recentNotesContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(255, 255, 255, 0.05)"
                      : "rgba(0, 0, 0, 0.03)",
                    borderColor: isDark
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.08)",
                  },
                ]}
              >
                {recentNotes.slice(0, 5).map((recentNote, index) => (
                  <Pressable
                    key={index}
                    onPress={() => selectRecentNote(recentNote)}
                    style={({ pressed }) => [
                      styles.recentNoteItem,
                      {
                        backgroundColor: pressed
                          ? isDark
                            ? "rgba(255, 255, 255, 0.1)"
                            : "rgba(0, 0, 0, 0.05)"
                          : "transparent",
                      },
                    ]}
                  >
                    <ThemedText type="small" numberOfLines={1}>
                      {recentNote}
                    </ThemedText>
                  </Pressable>
                ))}
              </Animated.View>
            ) : null}

            <View
              style={[
                styles.noteInputContainer,
                {
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(0, 0, 0, 0.03)",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.08)",
                },
              ]}
            >
              <TextInput
                style={[styles.noteInput, { color: theme.text }]}
                value={note}
                onChangeText={setNote}
                placeholder="What's this for?"
                placeholderTextColor={theme.textSecondary}
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <Button
              onPress={handleSubmit}
              disabled={!isValid || isLoading}
              style={[
                styles.submitButton,
                {
                  backgroundColor: isValid ? theme.primary : theme.border,
                },
              ]}
            >
              {isLoading ? "Adding..." : "Add to Savings"}
            </Button>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

interface QuickAmountButtonProps {
  value: number;
  isSelected: boolean;
  onPress: () => void;
  theme: any;
  isDark: boolean;
}

function QuickAmountButton({
  value,
  isSelected,
  onPress,
  theme,
  isDark,
}: QuickAmountButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.quickAmountButton,
        {
          backgroundColor: isSelected
            ? isDark
              ? "rgba(74, 222, 128, 0.2)"
              : "rgba(34, 197, 94, 0.1)"
            : isDark
            ? "rgba(255, 255, 255, 0.05)"
            : "rgba(0, 0, 0, 0.03)",
          borderColor: isSelected
            ? theme.primary
            : isDark
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(0, 0, 0, 0.08)",
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        type="small"
        style={[
          styles.quickAmountText,
          { color: isSelected ? theme.primary : theme.text },
        ]}
      >
        ${value}
      </ThemedText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: BorderRadius["2xl"],
    borderTopRightRadius: BorderRadius["2xl"],
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontWeight: "700",
  },
  iconContainer: {
    marginLeft: Spacing.sm,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  quickAmountsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  quickAmountButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  quickAmountText: {
    fontWeight: "600",
  },
  inputSection: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontWeight: "500",
    marginBottom: Spacing.sm,
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
  },
  currencySymbol: {
    marginRight: Spacing.xs,
  },
  amountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  noteLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  recentButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  recentText: {
    fontWeight: "500",
    marginRight: 4,
  },
  recentNotesContainer: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    overflow: "hidden",
  },
  recentNoteItem: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  noteInputContainer: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: "center",
  },
  noteInput: {
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: Spacing.md,
  },
  submitButton: {
    width: "100%",
  },
});
