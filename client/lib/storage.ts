import AsyncStorage from "@react-native-async-storage/async-storage";
import { Transaction } from "@/components/TransactionItem";

const STORAGE_KEYS = {
  GOAL_NAME: "savings_goal_name",
  GOAL_TARGET: "savings_goal_target",
  CURRENT_AMOUNT: "savings_current_amount",
  TRANSACTIONS: "savings_transactions",
  RECENT_NOTES: "savings_recent_notes",
};

export interface SavingsData {
  goalName: string;
  goalTarget: number;
  currentAmount: number;
  transactions: Transaction[];
  recentNotes: string[];
}

const DEFAULT_DATA: SavingsData = {
  goalName: "My Savings Goal",
  goalTarget: 4000,
  currentAmount: 0,
  transactions: [],
  recentNotes: [],
};

export async function loadSavingsData(): Promise<SavingsData> {
  try {
    const [
      goalName,
      goalTarget,
      currentAmount,
      transactionsJson,
      recentNotesJson,
    ] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.GOAL_NAME),
      AsyncStorage.getItem(STORAGE_KEYS.GOAL_TARGET),
      AsyncStorage.getItem(STORAGE_KEYS.CURRENT_AMOUNT),
      AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
      AsyncStorage.getItem(STORAGE_KEYS.RECENT_NOTES),
    ]);

    const transactions: Transaction[] = transactionsJson
      ? JSON.parse(transactionsJson).map((t: any) => ({
          ...t,
          createdAt: new Date(t.createdAt),
        }))
      : [];

    const recentNotes: string[] = recentNotesJson
      ? JSON.parse(recentNotesJson)
      : [];

    return {
      goalName: goalName || DEFAULT_DATA.goalName,
      goalTarget: goalTarget ? parseFloat(goalTarget) : DEFAULT_DATA.goalTarget,
      currentAmount: currentAmount
        ? parseFloat(currentAmount)
        : DEFAULT_DATA.currentAmount,
      transactions,
      recentNotes,
    };
  } catch (error) {
    console.error("Error loading savings data:", error);
    return DEFAULT_DATA;
  }
}

export async function saveGoal(name: string, target: number): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.GOAL_NAME, name),
      AsyncStorage.setItem(STORAGE_KEYS.GOAL_TARGET, target.toString()),
    ]);
  } catch (error) {
    console.error("Error saving goal:", error);
    throw error;
  }
}

export async function addTransaction(
  amount: number,
  note: string,
  currentTransactions: Transaction[],
  currentAmount: number,
  recentNotes: string[]
): Promise<{ transactions: Transaction[]; newAmount: number; recentNotes: string[] }> {
  try {
    const newTransaction: Transaction = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      amount,
      note,
      createdAt: new Date(),
    };

    const updatedTransactions = [newTransaction, ...currentTransactions];
    const newAmount = currentAmount + amount;

    let updatedRecentNotes = [...recentNotes];
    if (note.trim()) {
      updatedRecentNotes = updatedRecentNotes.filter((n) => n !== note);
      updatedRecentNotes.unshift(note);
      updatedRecentNotes = updatedRecentNotes.slice(0, 10);
    }

    await Promise.all([
      AsyncStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(updatedTransactions)
      ),
      AsyncStorage.setItem(STORAGE_KEYS.CURRENT_AMOUNT, newAmount.toString()),
      AsyncStorage.setItem(
        STORAGE_KEYS.RECENT_NOTES,
        JSON.stringify(updatedRecentNotes)
      ),
    ]);

    return {
      transactions: updatedTransactions,
      newAmount,
      recentNotes: updatedRecentNotes,
    };
  } catch (error) {
    console.error("Error adding transaction:", error);
    throw error;
  }
}

export async function deleteTransaction(
  transactionId: string,
  currentTransactions: Transaction[],
  currentAmount: number
): Promise<{ transactions: Transaction[]; newAmount: number }> {
  try {
    const transactionToDelete = currentTransactions.find(
      (t) => t.id === transactionId
    );
    if (!transactionToDelete) {
      throw new Error("Transaction not found");
    }

    const updatedTransactions = currentTransactions.filter(
      (t) => t.id !== transactionId
    );
    const newAmount = Math.max(0, currentAmount - transactionToDelete.amount);

    await Promise.all([
      AsyncStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(updatedTransactions)
      ),
      AsyncStorage.setItem(STORAGE_KEYS.CURRENT_AMOUNT, newAmount.toString()),
    ]);

    return {
      transactions: updatedTransactions,
      newAmount,
    };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
}

export function groupTransactionsByDate(
  transactions: Transaction[]
): { title: string; subtotal: number; transactions: Transaction[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const groups: { [key: string]: Transaction[] } = {
    Today: [],
    Yesterday: [],
    "This Week": [],
    "Last Week": [],
    "This Month": [],
    Older: [],
  };

  transactions.forEach((transaction) => {
    const date = new Date(transaction.createdAt);
    const transactionDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    if (transactionDate.getTime() === today.getTime()) {
      groups["Today"].push(transaction);
    } else if (transactionDate.getTime() === yesterday.getTime()) {
      groups["Yesterday"].push(transaction);
    } else if (transactionDate >= thisWeekStart && transactionDate < yesterday) {
      groups["This Week"].push(transaction);
    } else if (transactionDate >= lastWeekStart && transactionDate < thisWeekStart) {
      groups["Last Week"].push(transaction);
    } else if (transactionDate >= thisMonthStart && transactionDate < lastWeekStart) {
      groups["This Month"].push(transaction);
    } else {
      groups["Older"].push(transaction);
    }
  });

  const orderedKeys = [
    "Today",
    "Yesterday",
    "This Week",
    "Last Week",
    "This Month",
    "Older",
  ];

  return orderedKeys
    .filter((key) => groups[key].length > 0)
    .map((key) => ({
      title: key,
      subtotal: groups[key].reduce((sum, t) => sum + t.amount, 0),
      transactions: groups[key].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    }));
}
