import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Modal,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface GoalEditorProps {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string, target: number) => void;
  currentName: string;
  currentTarget: number;
}

export function GoalEditor({
  visible,
  onClose,
  onSave,
  currentName,
  currentTarget,
}: GoalEditorProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(currentName);
  const [target, setTarget] = useState(currentTarget.toString());

  useEffect(() => {
    if (visible) {
      setName(currentName);
      setTarget(currentTarget.toString());
    }
  }, [visible, currentName, currentTarget]);

  const handleSave = () => {
    const numTarget = parseFloat(target);
    if (!name.trim() || isNaN(numTarget) || numTarget <= 0) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSave(name.trim(), numTarget);
    onClose();
  };

  const isValid = name.trim().length > 0 && parseFloat(target) > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={styles.overlay}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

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
            <ThemedText type="h4" style={styles.title}>
              Edit Goal
            </ThemedText>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
              hitSlop={12}
            >
              <Feather name="x" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.inputSection}>
            <ThemedText type="small" style={styles.label}>
              Goal Name
            </ThemedText>
            <View
              style={[
                styles.inputContainer,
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
                style={[styles.input, { color: theme.text }]}
                value={name}
                onChangeText={setName}
                placeholder="My Savings Goal"
                placeholderTextColor={theme.textSecondary}
                returnKeyType="next"
              />
            </View>
          </View>

          <View style={styles.inputSection}>
            <ThemedText type="small" style={styles.label}>
              Target Amount
            </ThemedText>
            <View
              style={[
                styles.inputContainer,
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
                style={[styles.input, { color: theme.text }]}
                value={target}
                onChangeText={setTarget}
                placeholder="1000"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <Button
              onPress={handleSave}
              disabled={!isValid}
              style={[
                styles.submitButton,
                {
                  backgroundColor: isValid ? theme.primary : theme.border,
                },
              ]}
            >
              Save Changes
            </Button>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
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
  title: {
    fontWeight: "700",
  },
  closeButton: {
    padding: Spacing.xs,
  },
  inputSection: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontWeight: "500",
    marginBottom: Spacing.sm,
  },
  inputContainer: {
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
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  buttonContainer: {
    marginTop: Spacing.md,
  },
  submitButton: {
    width: "100%",
  },
});
