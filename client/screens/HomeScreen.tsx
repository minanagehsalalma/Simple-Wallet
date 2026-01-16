import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, ScrollView, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import Animated, {
  FadeInDown,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { LiquidProgress } from "@/components/LiquidProgress";
import { AddMoneyModal } from "@/components/AddMoneyModal";
import { GoalEditor } from "@/components/GoalEditor";
import {
  TransactionItem,
  TransactionGroup,
  Transaction,
} from "@/components/TransactionItem";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import {
  loadSavingsData,
  saveGoal,
  addTransaction,
  deleteTransaction,
  groupTransactionsByDate,
  SavingsData,
} from "@/lib/storage";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();

  const [savingsData, setSavingsData] = useState<SavingsData>({
    goalName: "My Savings Goal",
    goalTarget: 4000,
    currentAmount: 0,
    transactions: [],
    recentNotes: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [isAddingMoney, setIsAddingMoney] = useState(false);
  const [shouldCelebrate, setShouldCelebrate] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await loadSavingsData();
      setSavingsData(data);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadData();
  }, [loadData]);

  const handleAddMoney = useCallback(
    async (amount: number, note: string) => {
      setIsAddingMoney(true);
      try {
        const result = await addTransaction(
          amount,
          note,
          savingsData.transactions,
          savingsData.currentAmount,
          savingsData.recentNotes
        );

        setSavingsData((prev) => ({
          ...prev,
          transactions: result.transactions,
          currentAmount: result.newAmount,
          recentNotes: result.recentNotes,
        }));

        setShouldCelebrate(true);
        setTimeout(() => setShouldCelebrate(false), 500);

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        console.error("Error adding money:", error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } finally {
        setIsAddingMoney(false);
      }
    },
    [savingsData]
  );

  const handleDeleteTransaction = useCallback(
    async (transactionId: string) => {
      try {
        const result = await deleteTransaction(
          transactionId,
          savingsData.transactions,
          savingsData.currentAmount
        );

        setSavingsData((prev) => ({
          ...prev,
          transactions: result.transactions,
          currentAmount: result.newAmount,
        }));

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        console.error("Error deleting transaction:", error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    [savingsData]
  );

  const handleSaveGoal = useCallback(
    async (name: string, target: number) => {
      try {
        await saveGoal(name, target);
        setSavingsData((prev) => ({
          ...prev,
          goalName: name,
          goalTarget: target,
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        console.error("Error saving goal:", error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    []
  );

  const percentage =
    savingsData.goalTarget > 0
      ? (savingsData.currentAmount / savingsData.goalTarget) * 100
      : 0;

  const groupedTransactions = groupTransactionsByDate(savingsData.transactions);

  const settingsButtonScale = useSharedValue(1);

  const settingsButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: settingsButtonScale.value }],
  }));

  const handleSettingsPressIn = () => {
    settingsButtonScale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  };

  const handleSettingsPressOut = () => {
    settingsButtonScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  if (isLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.backgroundRoot },
        ]}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      >
        <Animated.View
          entering={FadeInDown.delay(100).duration(500)}
          style={styles.headerSection}
        >
          <View style={styles.labelContainer}>
            <View style={styles.labelBadge}>
              <Feather name="target" size={14} color={theme.primary} />
              <ThemedText
                type="small"
                style={[styles.labelText, { color: theme.primary }]}
              >
                SAVINGS TRACKER
              </ThemedText>
            </View>
          </View>

          <View style={styles.goalTitleRow}>
            <ThemedText type="h3" style={styles.goalTitle}>
              {savingsData.goalName}
            </ThemedText>
            <AnimatedPressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowGoalEditor(true);
              }}
              onPressIn={handleSettingsPressIn}
              onPressOut={handleSettingsPressOut}
              style={[
                styles.settingsButton,
                settingsButtonAnimatedStyle,
              ]}
              hitSlop={8}
            >
              <Feather name="settings" size={18} color={theme.textSecondary} />
            </AnimatedPressable>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(200).duration(500)}
          style={styles.progressSection}
        >
          <LiquidProgress
            percentage={percentage}
            currentAmount={savingsData.currentAmount}
            targetAmount={savingsData.goalTarget}
            onCelebrate={shouldCelebrate}
          />

          {percentage >= 100 ? (
            <Animated.View
              entering={FadeIn.delay(300).duration(400)}
              style={[
                styles.celebrationBanner,
                {
                  backgroundColor: isDark
                    ? "rgba(74, 222, 128, 0.15)"
                    : "rgba(34, 197, 94, 0.1)",
                },
              ]}
            >
              <Feather name="award" size={20} color={theme.primary} />
              <ThemedText
                type="body"
                style={[styles.celebrationText, { color: theme.primary }]}
              >
                Goal Achieved! Congratulations!
              </ThemedText>
            </Animated.View>
          ) : null}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(300).duration(500)}
          style={styles.addButtonSection}
        >
          <Button
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowAddMoneyModal(true);
            }}
            style={styles.addButton}
          >
            <View style={styles.addButtonContent}>
              <Feather
                name="plus"
                size={20}
                color={theme.buttonText}
                style={styles.addButtonIcon}
              />
              <ThemedText
                type="body"
                style={[styles.addButtonText, { color: theme.buttonText }]}
              >
                Add Money
              </ThemedText>
            </View>
          </Button>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(400).duration(500)}
          style={styles.historySection}
        >
          <View style={styles.historySectionHeader}>
            <Feather
              name="trending-up"
              size={18}
              color={theme.text}
              style={styles.historyIcon}
            />
            <ThemedText type="h4" style={styles.historyTitle}>
              Transaction History
            </ThemedText>
          </View>

          {groupedTransactions.length === 0 ? (
            <View
              style={[
                styles.emptyState,
                {
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.03)"
                    : "rgba(0, 0, 0, 0.02)",
                },
              ]}
            >
              <View
                style={[
                  styles.emptyIconContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(74, 222, 128, 0.1)"
                      : "rgba(34, 197, 94, 0.08)",
                  },
                ]}
              >
                <Feather name="inbox" size={32} color={theme.primary} />
              </View>
              <ThemedText
                type="body"
                style={[styles.emptyText, { color: theme.textSecondary }]}
              >
                No transactions yet
              </ThemedText>
              <ThemedText
                type="small"
                style={[styles.emptySubtext, { color: theme.textSecondary }]}
              >
                Add money to start tracking your savings
              </ThemedText>
            </View>
          ) : (
            <View style={styles.transactionsList}>
              {groupedTransactions.map((group, groupIndex) => (
                <TransactionGroup
                  key={group.title}
                  title={group.title}
                  subtotal={group.subtotal}
                >
                  {group.transactions.map((transaction, index) => (
                    <TransactionItem
                      key={transaction.id}
                      transaction={transaction}
                      onDelete={handleDeleteTransaction}
                      index={groupIndex * 10 + index}
                    />
                  ))}
                </TransactionGroup>
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <AddMoneyModal
        visible={showAddMoneyModal}
        onClose={() => setShowAddMoneyModal(false)}
        onAddMoney={handleAddMoney}
        recentNotes={savingsData.recentNotes}
        isLoading={isAddingMoney}
      />

      <GoalEditor
        visible={showGoalEditor}
        onClose={() => setShowGoalEditor(false)}
        onSave={handleSaveGoal}
        currentName={savingsData.goalName}
        currentTarget={savingsData.goalTarget}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  headerSection: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  labelContainer: {
    marginBottom: Spacing.sm,
  },
  labelBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  labelText: {
    fontWeight: "600",
    letterSpacing: 1,
    marginLeft: Spacing.xs,
  },
  goalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  goalTitle: {
    fontWeight: "700",
    textAlign: "center",
  },
  settingsButton: {
    marginLeft: Spacing.sm,
    padding: Spacing.xs,
  },
  progressSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  celebrationBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.lg,
  },
  celebrationText: {
    fontWeight: "600",
    marginLeft: Spacing.sm,
  },
  addButtonSection: {
    marginBottom: Spacing["2xl"],
    paddingHorizontal: Spacing.xl,
  },
  addButton: {
    flexDirection: "row",
  },
  addButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonIcon: {
    marginRight: Spacing.sm,
  },
  addButtonText: {
    fontWeight: "600",
  },
  historySection: {},
  historySectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  historyIcon: {
    marginRight: Spacing.sm,
  },
  historyTitle: {
    fontWeight: "600",
  },
  transactionsList: {},
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["4xl"],
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  emptyText: {
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    textAlign: "center",
  },
});
