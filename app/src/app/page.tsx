"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  House, Wallet, ShoppingBasket, ListTodo, Bell,
  Users, Settings, Plus, Check, ArrowUpRight,
  ArrowDownRight, CalendarDays, Search, Menu,
  CircleUserRound, Clock, Trash2, X, Copy, LogOut
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

type Task = {
  id: string;
  title: string;
  done: boolean;
  person: string;
};

type Product = {
  id: string;
  title: string;
  done: boolean;
  quantity: number;
  price: number;
};

const initialTasks: Task[] = [
  { id: "1", title: "Platiti račun za struju", done: false, person: "Ana" },
  { id: "2", title: "Očistiti stan", done: false, person: "Marko" },
  { id: "3", title: "Organizovati porodični ručak", done: true, person: "Ana" },
];

const initialProducts: Product[] = [
  { id: "1", title: "Mleko", done: false, quantity: 1, price: 0 },
  { id: "2", title: "Hleb", done: false, quantity: 1, price: 0 },
  { id: "3", title: "Jaja", done: true, quantity: 1, price: 0 },
  { id: "4", title: "Voće", done: false, quantity: 1, price: 0 },
];

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekDates(selectedDate: string) {
  if (!selectedDate) return [];

  const date = new Date(`${selectedDate}T12:00:00`);
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + index);

    return getLocalDateString(current);
  });
}

const navigation = [
  { id: "Pregled", icon: House },
  { id: "Planer", icon: CalendarDays },
  { id: "Finansije", icon: Wallet },
  { id: "Kupovina", icon: ShoppingBasket },
  { id: "Porodica", icon: Users },
];

const money = (n: number) =>
  n.toLocaleString("sr-RS") + " RSD";

export default function Home() {
  const router = useRouter();

const [familyName, setFamilyName] = useState("");
const [familyId, setFamilyId] = useState("");
const [userId, setUserId] = useState("");
const [userName, setUserName] = useState("Član porodice");

const [loadingFamily, setLoadingFamily] = useState(true);
const [isAuthenticated, setIsAuthenticated] = useState(false);
const [familyError, setFamilyError] = useState("");

  const [active, setActive] = useState("Pregled");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [plannerItems, setPlannerItems] = useState<any[]>([]);
const [plannerOccurrences, setPlannerOccurrences] = useState<any[]>([]);
const [plannerAssignees, setPlannerAssignees] = useState<any[]>([]);
const [plannerLoading, setPlannerLoading] = useState(false);

const [plannerView, setPlannerView] = useState("Nedelja");
const [plannerSelectedDate, setPlannerSelectedDate] = useState("");



const [showPlannerForm, setShowPlannerForm] = useState(false);
const [showConflictModal, setShowConflictModal] = useState(false);
const [plannerConflicts, setPlannerConflicts] = useState<string[]>([]);
const [completedHistorySearch, setCompletedHistorySearch] = useState("");
const [completedHistoryUserId, setCompletedHistoryUserId] = useState("all");
const [plannerAssigneeFilter, setPlannerAssigneeFilter] = useState("all");
const [plannerTitle, setPlannerTitle] = useState("");
const [plannerDescription, setPlannerDescription] = useState("");
const [plannerType, setPlannerType] = useState("task");
const [plannerStartDate, setPlannerStartDate] = useState("");
const [plannerIsRecurring, setPlannerIsRecurring] = useState(false);
const [plannerRecurrenceType, setPlannerRecurrenceType] = useState("daily");
const [plannerRecurrenceEndDate, setPlannerRecurrenceEndDate] = useState("");


const [plannerEndDate, setPlannerEndDate] = useState("");
const [plannerStartTime, setPlannerStartTime] = useState("");
const [plannerEndTime, setPlannerEndTime] = useState("");
const [plannerAllDay, setPlannerAllDay] = useState(false);
const [plannerAssignedUsers, setPlannerAssignedUsers] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [incomes, setIncomes] = useState<any[]>([]);
const [expenses, setExpenses] = useState<any[]>([]);
const [budgets, setBudgets] = useState<any[]>([]);
const [budgetCategory, setBudgetCategory] = useState("Računi");
const [budgetAmount, setBudgetAmount] = useState("");
const [budgetNote, setBudgetNote] = useState("");
const [budgetMonth, setBudgetMonth] = useState("");
const [financeTab, setFinanceTab] = useState("Pregled");
const [incomeTitle, setIncomeTitle] = useState("");
const [incomeAmount, setIncomeAmount] = useState("");

const [expenseTitle, setExpenseTitle] = useState("");
const [expenseAmount, setExpenseAmount] = useState("");

const [selectedMonth, setSelectedMonth] = useState("");
const [monthOptions, setMonthOptions] = useState<
  { value: string; label: string }[]
>([]);
const [budgetMonthOptions, setBudgetMonthOptions] = useState<
  { value: string; label: string }[]
>([]);

useEffect(() => {
  const now = new Date();

  const options = Array.from({ length: 24 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - index,
      1
    );

    const value = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const label = date.toLocaleDateString("sr-RS", {
      month: "long",
      year: "numeric",
    });

    return {
      value,
      label: label.charAt(0).toUpperCase() + label.slice(1).replace(/\.$/, ""),
    };
  });

  setMonthOptions(options);
  setSelectedMonth(options[0].value);
  setBudgetMonth(options[0].value);
  const budgetOptions = Array.from({ length: 26 }, (_, index) => {
  const date = new Date(
    now.getFullYear(),
    now.getMonth() + 1 - index,
    1
  );

  const value = `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;

  const label = date.toLocaleDateString("sr-RS", {
    month: "long",
    year: "numeric",
  });

  return {
    value,
    label: label.charAt(0).toUpperCase() + label.slice(1).replace(/\.$/, ""),
  };
});

setBudgetMonthOptions(budgetOptions);
}, []);

const [incomeCategory, setIncomeCategory] = useState("Plata");
const [expenseCategory, setExpenseCategory] = useState("Hrana");

  const totalShopping = products.reduce(
  (sum, product) => sum + product.quantity * product.price,
  0
);

const boughtShopping = products
  .filter(product => product.done)
  .reduce(
    (sum, product) => sum + product.quantity * product.price,
    0
  );

const pendingShopping = totalShopping - boughtShopping;
const totalIncome = incomes.reduce(
  (sum, item) => sum + Number(item.amount),
  0
);



const totalExpenses = expenses.reduce(
  (sum, item) => sum + Number(item.amount),
  0
);

const monthlyIncomes = incomes.filter(item =>
  item.received_at?.startsWith(selectedMonth)
);

const monthlyExpenses = expenses.filter(item =>
  item.spent_at?.startsWith(selectedMonth)
);

const monthlyIncomeTotal = monthlyIncomes.reduce(
  (sum, item) => sum + Number(item.amount),
  0
);

const monthlyExpenseTotal = monthlyExpenses.reduce(
  (sum, item) => sum + Number(item.amount),
  0
);

const nextMonthStart = selectedMonth
  ? (() => {
      const [year, month] = selectedMonth.split("-").map(Number);
      return `${month === 12 ? year + 1 : year}-${String(
        month === 12 ? 1 : month + 1
      ).padStart(2, "0")}-01`;
    })()
  : "9999-12-31";

const monthlyBalance = incomes
  .filter(item => item.received_at < nextMonthStart)
  .reduce((sum, item) => sum + Number(item.amount), 0)
  -
  expenses
    .filter(item => item.spent_at < nextMonthStart)
    .reduce((sum, item) => sum + Number(item.amount), 0);

const expensesByCategory = monthlyExpenses.reduce(
  (groups: Record<string, number>, expense) => {
    const category = expense.category || "Ostalo";

    groups[category] =
      (groups[category] || 0) + Number(expense.amount);

    return groups;
  },
  {}
);

const categoryEntries = Object.entries(expensesByCategory);

const balance = totalIncome - totalExpenses;
  const [taskInput, setTaskInput] = useState("");
  const [reminders, setReminders] = useState<any[]>([]);
const [familyMembers, setFamilyMembers] = useState<any[]>([]);
const [familyInviteCode, setFamilyInviteCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");
const [joiningFamily, setJoiningFamily] = useState(false);
const [joinMessage, setJoinMessage] = useState("");
const [reminderInput, setReminderInput] = useState("");
const [reminderDate, setReminderDate] = useState("");
const [reminderTime, setReminderTime] = useState("");
const [reminderAssignedTo, setReminderAssignedTo] = useState("");
  const [productInput, setProductInput] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
useEffect(() => {
  let active = true;

  async function loadFamily() {
    let stage = "Početak";
    try {
       stage = "Provera prijavljenog korisnika";
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
  router.replace("/login");
  return;
}
      
      setIsAuthenticated(true);
      
      const { data: profile, error: profileError } = await supabase
  .from("profiles")
  .select("full_name")
  .eq("id", user.id)
  .maybeSingle();

if (profileError) throw profileError;

if (profile?.full_name) {
  setUserName(profile.full_name);
}
 stage = "Učitavanje članstva";
      const { data: membership, error: memberError } =
        await supabase
          .from("family_members")
          .select("family_id")
          .eq("user_id", user.id)
          .maybeSingle();

      if (memberError) throw memberError;

      if (!membership) {
        router.replace("/family");
        return;
      }
      console.log("TEST ČLANSTVO:", {
  userId: user.id,
  membership,
  memberError,
});

stage = "Učitavanje porodice";
      const { data: family, error: familyError } =
        await supabase
          .from("families")
.select("name, invite_code")
.eq("id", membership.family_id)
.single();

      if (familyError) throw familyError;

      if (active) {
  setFamilyName(family.name);
  setFamilyInviteCode(family.invite_code ?? "");
  setFamilyId(membership.family_id);
  setUserId(user.id);
}
    } catch (error: unknown) {
  console.error("GREŠKA PRI UČITAVANJU PORODICE");
  console.error("Korak:", stage);
  console.error("Greška kao tekst:", String(error));

  if (error && typeof error === "object") {
    const err = error as Record<string, unknown>;

    console.error("Detalji greške:", {
      message: err.message,
      code: err.code,
      details: err.details,
      hint: err.hint,
      name: err.name,
    });
  }

  if (active) {
    setFamilyError(
      error instanceof Error ? error.message : String(error)
    );
  }

      if (active) {
        setFamilyError(
          error instanceof Error ? error.message : String(error)
        );
      }
    } finally {
      if (active) {
        setLoadingFamily(false);
      }
    }
  }

  loadFamily();

  return () => {
    active = false;
  };
}, [router]);


useEffect(() => {
  if (!familyId || !userId) return;

  async function loadTasks() {
    const { data, error } = await supabase
      .from("tasks")
      .select("id, title, is_done, assigned_to")
      .eq("family_id", familyId);

    if (error) {
      console.error("Greška pri učitavanju zadataka:", error);
      return;
    }

    setTasks(
      (data ?? []).map(task => ({
        id: task.id,
        title: task.title,
        done: task.is_done ?? false,
        person: task.assigned_to === userId ? userName : "Član porodice",
      }))
    );
  }

  loadTasks();
}, [familyId, userId]);

useEffect(() => {
  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  setPlannerSelectedDate(localDate);
  setPlannerStartDate(localDate);
}, []);

useEffect(() => {
  if (!familyId) return;

  async function loadReminders() {
    const { data, error } = await supabase
      .from("reminders")
      .select("id, title, remind_at, assigned_to, is_done")
      .eq("family_id", familyId)
      .order("remind_at", { ascending: true });

    if (error) {
  console.error("Greška pri učitavanju podsetnika:", JSON.stringify(error, null, 2));
  alert(JSON.stringify(error, null, 2));
  return;
}

    setReminders(data ?? []);
  }

  loadReminders();
}, [familyId]);


useEffect(() => {
  if (!familyId) return;

  async function loadFamilyMembers() {
    const { data: members, error: membersError } = await supabase
      .from("family_members")
      .select("id, user_id, role")
      .eq("family_id", familyId);

    if (membersError) {
      console.error(
        "Greška pri učitavanju članova:",
        JSON.stringify(membersError, null, 2)
      );
      return;
    }

    const userIds = (members ?? []).map((member) => member.user_id);

    if (userIds.length === 0) {
      setFamilyMembers([]);
      return;
    }

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);

    if (profilesError) {
      console.error(
        "Greška pri učitavanju profila:",
        JSON.stringify(profilesError, null, 2)
      );
      return;
    }

    setFamilyMembers(
      (members ?? []).map((member) => {
        const profile = (profiles ?? []).find(
          (p) => p.id === member.user_id
        );

        return {
          id: member.id,
          user_id: member.user_id,
          role: member.role,
          full_name: profile?.full_name ?? "Nepoznato ime",
        };
      })
    );
  }

  loadFamilyMembers();
}, [familyId]);

useEffect(() => {
  if (!familyId) return;

  async function loadPlanner() {
    setPlannerLoading(true);

    const [itemsResult, occurrencesResult, assigneesResult] =
      await Promise.all([
        supabase
          .from("planner_items")
          .select("*")
          .eq("family_id", familyId)
          .eq("is_active", true)
          .order("start_date", { ascending: true }),

        supabase
          .from("planner_occurrences")
          .select("*")
          .eq("family_id", familyId)
          .order("start_date", { ascending: true }),

        supabase
          .from("planner_assignees")
          .select("*")
          .eq("family_id", familyId),
      ]);

    if (itemsResult.error) {
      console.error("Greška pri učitavanju obaveza:", itemsResult.error);
      setPlannerLoading(false);
      return;
    }

    if (occurrencesResult.error) {
      console.error("Greška pri učitavanju termina:", occurrencesResult.error);
      setPlannerLoading(false);
      return;
    }

    if (assigneesResult.error) {
      console.error("Greška pri učitavanju zaduženja:", assigneesResult.error);
      setPlannerLoading(false);
      return;
    }

    setPlannerItems(itemsResult.data ?? []);
    setPlannerOccurrences(occurrencesResult.data ?? []);
    setPlannerAssignees(assigneesResult.data ?? []);
    setPlannerLoading(false);
  }

  loadPlanner();
}, [familyId]);

useEffect(() => {
  if (!familyId) return;

async function loadFinances() {
  const [incomeResult, expenseResult, budgetResult] =
    await Promise.all([
      supabase
        .from("incomes")
        .select("id, title, category, amount, received_at")
        .eq("family_id", familyId),

      supabase
        .from("expenses")
        .select("id, title, category, amount, spent_at")
        .eq("family_id", familyId),

      supabase
        .from("budgets")
        .select("id, month, category, amount, note")
        .eq("family_id", familyId),
    ]);

  if (incomeResult.error) {
    console.error(
      "Greška pri učitavanju prihoda:",
      JSON.stringify(incomeResult.error, null, 2)
    );
    return;
  }

  if (expenseResult.error) {
    console.error(
      "Greška pri učitavanju troškova:",
      JSON.stringify(expenseResult.error, null, 2)
    );
    return;
  }

  if (budgetResult.error) {
    console.error(
      "Greška pri učitavanju budžeta:",
      JSON.stringify(budgetResult.error, null, 2)
    );
    return;
  }

  setIncomes(incomeResult.data ?? []);
  setExpenses(expenseResult.data ?? []);
  setBudgets(budgetResult.data ?? []);
}

  loadFinances();
}, [familyId]);

async function handleLogout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Greška pri odjavljivanju:", error);
    return;
  }

  router.replace("/login");
  router.refresh();
}
async function handleJoinFamily() {
  if (!inviteCode.trim()) {
    setJoinMessage("Unesite pristupni kod.");
    return;
  }

  setJoiningFamily(true);
  setJoinMessage("");

  try {
    const { data: familyIdResult, error } = await supabase.rpc(
      "join_family_by_invite_code",
      {
        p_invite_code: inviteCode.trim(),
      }
    );

    if (error) throw error;

    const { data: family, error: familyError } = await supabase
      .from("families")
      .select("name, invite_code")
      .eq("id", familyIdResult)
      .single();

    if (familyError) throw familyError;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) throw new Error("Korisnik nije prijavljen.");

    setFamilyId(familyIdResult);
    setFamilyName(family.name);
    setFamilyInviteCode(family.invite_code ?? "");
    setUserId(user.id);

    setInviteCode("");
    setJoinMessage("Uspešno ste se pridružili porodici!");
  } catch (error) {
    setJoinMessage(
      error instanceof Error ? error.message : String(error)
    );
  } finally {
    setJoiningFamily(false);
  }
}



  const pendingTasks = tasks.filter(t => !t.done).length;
  const pendingProducts = products.filter(p => !p.done).length;
async function completePlannerOccurrence(
  occurrenceId: string,
  newStatus: "completed" | "scheduled"
) {
  const completedAt =
    newStatus === "completed" ? new Date().toISOString() : null;

  const { error } = await supabase
    .from("planner_occurrences")
    .update({
      status: newStatus,
      completed_at: completedAt,
    })
    .eq("id", occurrenceId);

  if (error) {
    console.error("Greška pri promeni statusa obaveze:", error);
    alert("Nije moguće promeniti status obaveze: " + error.message);
    return;
  }

  setPlannerOccurrences(current =>
    current.map(occurrence =>
      occurrence.id === occurrenceId
        ? {
            ...occurrence,
            status: newStatus,
            completed_at: completedAt,
          }
        : occurrence
    )
  );
}
async function savePlannerItem(skipConflictCheck = false) {
  if (!familyId || !userId || !plannerTitle.trim()) {
    alert("Unesi naziv obaveze.");
    return;
  }
    if (
    plannerIsRecurring &&
    (!plannerRecurrenceEndDate ||
      plannerRecurrenceEndDate < plannerStartDate)
  ) {
    alert("Za ponavljajuću obavezu izaberi završni datum koji nije pre početnog datuma.");
    return;
  }
// Provera preklapanja sa postojećim obavezama
const conflicts: string[] = [];

const newHasTime =
  !plannerAllDay && plannerStartTime && plannerEndTime;

const newStartMinutes = newHasTime
  ? Number(plannerStartTime.slice(0, 2)) * 60 +
    Number(plannerStartTime.slice(3, 5))
  : 0;

const newEndMinutes = newHasTime
  ? Number(plannerEndTime.slice(0, 2)) * 60 +
    Number(plannerEndTime.slice(3, 5))
  : 1440;

for (const existing of plannerItems) {
  if (existing.id === undefined) continue;

  const existingAssignees = plannerAssignees.filter(
    a => a.planner_item_id === existing.id
  );

  for (const assignedUserId of plannerAssignedUsers) {
    const isAssigned = existingAssignees.some(
      a => a.user_id === assignedUserId
    );

    if (!isAssigned) continue;

    const existingStartDate = existing.start_date;
    const existingEndDate = existing.end_date || existing.start_date;

    const datesOverlap =
      plannerStartDate >= existingStartDate &&
      plannerStartDate <= existingEndDate;

    if (!datesOverlap) continue;

// Obaveze bez vremena nisu automatski celodnevne
const existingIsAllDay = Boolean(existing.all_day);

const existingHasTime =
  !existingIsAllDay &&
  Boolean(existing.start_time && existing.end_time);

if (!plannerAllDay && !newHasTime) continue;
if (!existingIsAllDay && !existingHasTime) continue;

const memberName =
      familyMembers.find(m => m.user_id === assignedUserId)?.full_name ??
      "Nepoznato ime";


    const existingStartMinutes = existingHasTime
      ? Number(existing.start_time.slice(0, 2)) * 60 +
        Number(existing.start_time.slice(3, 5))
      : 0;

    const existingEndMinutes = existingHasTime
      ? Number(existing.end_time.slice(0, 2)) * 60 +
        Number(existing.end_time.slice(3, 5))
      : 1440;

    const overlapStart = Math.max(
      newStartMinutes,
      existingStartMinutes
    );

    const overlapEnd = Math.min(
      newEndMinutes,
      existingEndMinutes
    );

    if (overlapStart >= overlapEnd) continue;

    const overlapMinutes = overlapEnd - overlapStart;

    const durationText =
      overlapMinutes >= 60
        ? `${Math.floor(overlapMinutes / 60)} h ${
            overlapMinutes % 60
          } min`
        : `${overlapMinutes} min`;

    const existingTime = existingHasTime
      ? `${existing.start_time.slice(0, 5)}–${existing.end_time.slice(0, 5)}`
      : "Ceo dan";

    const newTime = newHasTime
      ? `${plannerStartTime}–${plannerEndTime}`
      : "Ceo dan";

    conflicts.push(
      `Član: ${memberName}\n` +
      `Postojeća obaveza: ${existing.title}\n` +
      `Datum: ${existing.start_date}\n` +
      `Vreme: ${existingTime}\n` +
      `Nova obaveza: ${plannerTitle}\n` +
      `Datum: ${plannerStartDate}\n` +
      `Vreme: ${newTime}\n` +
      `Preklapanje: ${durationText}`
    );
  }
}

if (!skipConflictCheck && conflicts.length > 0) {
  setPlannerConflicts(conflicts);
  setShowConflictModal(true);
  return;
}
  const { data: newItem, error: itemError } = await supabase
    .from("planner_items")
    .insert({
      family_id: familyId,
      title: plannerTitle.trim(),
      description: plannerDescription.trim() || null,
      item_type: plannerType,
      start_date: plannerStartDate,
      end_date: null,
      start_time: plannerAllDay ? null : plannerStartTime || null,
      end_time: plannerAllDay ? null : plannerEndTime || null,
      all_day: plannerAllDay,
            is_recurring: plannerIsRecurring,
      recurrence_rule: plannerIsRecurring
        ? { frequency: plannerRecurrenceType }
        : null,
      recurrence_end_date: plannerIsRecurring
        ? plannerRecurrenceEndDate
        : null,
      is_active: true,
      created_by: userId,
    })
    .select()
    .single();

  if (itemError) {
    console.error("Greška pri čuvanju obaveze:", itemError);
    alert("Greška pri čuvanju obaveze: " + itemError.message);
    return;
  }

  if (plannerAssignedUsers.length > 0) {
    const { error: assigneesError } = await supabase
      .from("planner_assignees")
      .insert(
        plannerAssignedUsers.map(assignedUserId => ({
          planner_item_id: newItem.id,
          family_id: familyId,
          user_id: assignedUserId,
          assigned_by: userId,
        }))
      );

    if (assigneesError) {
      console.error("Greška pri dodeli članova:", assigneesError);
      alert(
        "Obaveza je sačuvana, ali dodela članova nije uspela: " +
        assigneesError.message
      );
      setPlannerItems(current => [...current, newItem]);
      return;
    }
  }

const occurrenceDates: string[] = [];

const currentDate = new Date(`${plannerStartDate}T00:00:00.000Z`);
const lastDate = new Date(
  `${plannerIsRecurring ? plannerRecurrenceEndDate : plannerStartDate}T00:00:00.000Z`
);

while (currentDate <= lastDate) {
  occurrenceDates.push(currentDate.toISOString().slice(0, 10));

  if (occurrenceDates.length > 1000) {
    alert("Izabrani period je predugačak. Skrati period ponavljanja.");
    return;
  }

  if (!plannerIsRecurring || plannerRecurrenceType === "daily") {
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  } else if (plannerRecurrenceType === "weekly") {
    currentDate.setUTCDate(currentDate.getUTCDate() + 7);
  } else if (plannerRecurrenceType === "monthly") {
    const day = currentDate.getUTCDate();
    currentDate.setUTCDate(1);
    currentDate.setUTCMonth(currentDate.getUTCMonth() + 1);

    const lastDay = new Date(
      Date.UTC(
        currentDate.getUTCFullYear(),
        currentDate.getUTCMonth() + 1,
        0
      )
    ).getUTCDate();

    currentDate.setUTCDate(Math.min(day, lastDay));
  } else if (plannerRecurrenceType === "yearly") {
    const month = currentDate.getUTCMonth();
    const day = currentDate.getUTCDate();
    currentDate.setUTCDate(1);
    currentDate.setUTCFullYear(currentDate.getUTCFullYear() + 1);
    currentDate.setUTCMonth(month);

    const lastDay = new Date(
      Date.UTC(
        currentDate.getUTCFullYear(),
        month + 1,
        0
      )
    ).getUTCDate();

    currentDate.setUTCDate(Math.min(day, lastDay));
  }
}

const occurrenceRows = occurrenceDates.map(date => ({
  planner_item_id: newItem.id,
  family_id: familyId,
  original_start_date: date,
  start_date: date,
  end_date: null,
  start_time: plannerAllDay ? null : plannerStartTime || null,
  end_time: plannerAllDay ? null : plannerEndTime || null,
  all_day: plannerAllDay,
  status: "scheduled",
}));

const { data: newOccurrences, error: occurrenceError } = await supabase
  .from("planner_occurrences")
  .insert(occurrenceRows)
  .select();

if (occurrenceError) {
  console.error("Greška pri kreiranju termina:", occurrenceError);
  alert(
    "Obaveza je sačuvana, ali termini nisu kreirani: " +
    occurrenceError.message
  );
  return;
}

setPlannerOccurrences(current => [
  ...current,
  ...(newOccurrences || []),
]);

setPlannerOccurrences(current => [
  ...current,
  ...(newOccurrences || []),
]);

  setPlannerItems(current => [...current, newItem]);
  setPlannerAssignees(current => [
    ...current,
    ...plannerAssignedUsers.map(assignedUserId => ({
      planner_item_id: newItem.id,
      family_id: familyId,
      user_id: assignedUserId,
      assigned_by: userId,
    })),
  ]);

  setPlannerTitle("");
  setPlannerDescription("");
  setPlannerType("task");
  setPlannerStartTime("");
  setPlannerEndTime("");
  setPlannerAllDay(false);
  setPlannerAssignedUsers([]);
setShowPlannerForm(false);
setShowConflictModal(false);
setPlannerConflicts([]);

alert("Obaveza je uspešno sačuvana!");
}

async function toggleReminder(reminder: any) {
  const { data, error } = await supabase
    .from("reminders")
    .update({
      is_done: !reminder.is_done,
    })
    .eq("id", reminder.id)
    .eq("family_id", familyId)
    .select("id, is_done")
    .single();

  if (error) {
    console.error(
      "Greška pri promeni podsetnika:",
      JSON.stringify(error, null, 2)
    );
    alert("Status podsetnika nije promenjen.");
    return;
  }

  setReminders(old =>
    old.map(r =>
      r.id === reminder.id
        ? { ...r, is_done: data.is_done }
        : r
    )
  );
}

async function deleteReminder(reminderId: string) {
  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("id", reminderId)
    .eq("family_id", familyId);

  if (error) {
    console.error(
      "Greška pri brisanju podsetnika:",
      JSON.stringify(error, null, 2)
    );
    alert("Podsetnik nije obrisan.");
    return;
  }

  setReminders(old =>
    old.filter(reminder => reminder.id !== reminderId)
  );
}

async function addReminder() {
  const title = reminderInput.trim();

  if (!title || !reminderDate || !reminderTime) {
    alert("Unesite naziv, datum i vreme podsetnika.");
    return;
  }

  if (!familyId || !userId) {
    alert("Nedostaje podatak o porodici ili korisniku.");
    return;
  }

  const remindAt = new Date(
    `${reminderDate}T${reminderTime}`
  ).toISOString();

  const { data, error } = await supabase
    .from("reminders")
    .insert({
      family_id: familyId,
      title,
      remind_at: remindAt,
      assigned_to: reminderAssignedTo || userId,
      created_by: userId,
      is_done: false,
    })
    .select("id, title, remind_at, assigned_to, is_done")
    .single();

  if (error) {
  console.error(
    "Greška pri dodavanju podsetnika:",
    JSON.stringify(error, null, 2)
  );
  alert(JSON.stringify(error, null, 2));
  return;
}

  setReminders(old =>
    [...old, data].sort(
      (a, b) =>
        new Date(a.remind_at).getTime() -
        new Date(b.remind_at).getTime()
    )
  );

  setReminderInput("");
  setReminderDate("");
  setReminderTime("");
  setReminderAssignedTo("");
}


async function addTask() {
  const title = taskInput.trim();

  if (!title) return;

  if (!familyId || !userId) {
    console.error("Nedostaje ID porodice ili korisnika.");
    return;
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      family_id: familyId,
      title: title,
      is_done: false,
      assigned_to: userId,
      created_by: userId,
    })
    .select("id, title, is_done, assigned_to")
    .single();

if (error) {
  console.error(
    "DETALJNA GREŠKA PRI DODAVANJU:",
    JSON.stringify(error, null, 2)
  );

  console.error("Poruka:", error.message);
  console.error("Kod:", error.code);
  console.error("Detalji:", error.details);
  console.error("Uzrok:", error.hint);

  return;
}

  setTasks(old => [
    ...old,
    {
      id: data.id,
      title: data.title,
      done: data.is_done ?? false,
      person: userName,
    },
  ]);

  setTaskInput("");
}


async function toggleTask(task: Task) {
  const newStatus = !task.done;

  const { data: memberCheck, error: memberError } = await supabase
    .rpc("is_family_member", { fid: familyId });

  if (memberError || !memberCheck) {
    console.error("Provera članstva nije uspela:", memberError);
    alert("Nemate pristup ovoj porodičnoj listi.");
    return;
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({ is_done: newStatus })
    .eq("id", task.id)
    .eq("family_id", familyId)
    .select("id, is_done");

  if (error) {
    console.error("Greška pri promeni statusa:", error);
    alert("Promena zadatka nije sačuvana.");
    return;
  }

  if (!data || data.length === 0) {
    console.error("Baza nije vratila izmenjeni zadatak.");
    alert("Zadatak nije izmenjen u bazi.");
    return;
  }

  setTasks(old =>
    old.map(t =>
      t.id === task.id ? { ...t, done: newStatus } : t
    )
  );
}

async function deleteTask(taskId: string) {
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("family_id", familyId);

  if (error) {
    console.error("Greška pri brisanju zadatka:", error);
    return;
  }

  setTasks(old => old.filter(t => t.id !== taskId));
}


async function addIncome() {
  const title = incomeTitle.trim();
  const amount = Number(incomeAmount);

  if (!title || !incomeAmount || amount <= 0) return;

  if (!familyId || !userId) {
    console.error("Nedostaje ID porodice ili korisnika.");
    return;
  }

  const { data, error } = await supabase
    .from("incomes")
    .insert({
      family_id: familyId,
      user_id: userId,
      title,
      category: incomeCategory,
      amount,
      received_at: new Date().toISOString().slice(0, 10),
    })
    .select("id, title, category, amount, received_at")
    .single();

  if (error) {
    console.error("Greška pri dodavanju prihoda:", error);
    return;
  }

  setIncomes(old => [...old, data]);
  setIncomeTitle("");
  setIncomeAmount("");
  setIncomeCategory("Plata");
}

async function deleteIncome(incomeId: string) {
  const { error } = await supabase
    .from("incomes")
    .delete()
    .eq("id", incomeId)
    .eq("family_id", familyId);

  if (error) {
    console.error("Greška pri brisanju prihoda:", error);
    return;
  }

  setIncomes(old => old.filter(item => item.id !== incomeId));
}

async function addExpense() {
  const title = expenseTitle.trim();
  const amount = Number(expenseAmount);

  if (!title || !expenseAmount || amount <= 0) return;

  if (!familyId || !userId) {
    console.error("Nedostaje ID porodice ili korisnika.");
    return;
  }

  const { data, error } = await supabase
    .from("expenses")
    .insert({
      family_id: familyId,
      user_id: userId,
      title,
      category: expenseCategory,
      amount,
      spent_at: new Date().toISOString().slice(0, 10),
    })
    .select("id, title, category, amount, spent_at")
    .single();

  if (error) {
    console.error("Greška pri dodavanju troška:", error);
    return;
  }

  setExpenses(old => [...old, data]);
  setExpenseTitle("");
  setExpenseAmount("");
  setExpenseCategory("Hrana");
}


async function addBudget() {
  const amount = Number(budgetAmount);

  if (!budgetMonth || !budgetCategory || !budgetAmount || amount <= 0) {
    return;
  }

  if (!familyId) {
    console.error("Nedostaje ID porodice.");
    return;
  }

  const { data, error } = await supabase
    .from("budgets")
    .upsert(
      {
        family_id: familyId,
        month: `${budgetMonth}-01`,
        category: budgetCategory,
        amount,
        note: budgetNote.trim() || null,
      },
      {
        onConflict: "family_id,month,category",
      }
    )
    .select("id, month, category, amount, note")
    .single();

  if (error) {
  alert(
    "Greška pri čuvanju budžeta:\n" +
    "Poruka: " + (error.message || "Nema poruke") + "\n" +
    "Kod: " + (error.code || "Nema koda") + "\n" +
    "Detalji: " + (error.details || "Nema detalja") + "\n" +
    "Napomena: " + (error.hint || "Nema napomene")
  );

  console.error("Supabase greška:", error);
  return;
}

  setBudgets(old => [
    ...old.filter(
      item =>
        !(
          item.month?.startsWith(budgetMonth) &&
          item.category === budgetCategory
        )
    ),
    data,
  ]);

  setBudgetAmount("");
  setBudgetNote("");
}


async function deleteExpense(expenseId: string) {
  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("family_id", familyId);

  if (error) {
    console.error("Greška pri brisanju troška:", error);
    return;
  }

  setExpenses(old => old.filter(item => item.id !== expenseId));
}

async function addProduct() {
  const title = productInput.trim();

  if (!title) return;

  if (!familyId || !userId) {
    console.error("Nedostaje ID porodice ili korisnika.");
    return;
  }

  const { data, error } = await supabase
    .from("shopping_items")
    .insert({
      family_id: familyId,
      name: title,
      quantity: 1,
      price: 0,
      is_bought: false,
      added_by: userId,
    })
    .select("id, name, quantity, price, is_bought")
    .single();

  if (error) {
  console.error("GREŠKA DODAVANJA PROIZVODA:", {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });
  return;
}

  setProducts(old => [
    ...old,
    {
      id: data.id,
      title: data.name,
      done: data.is_bought ?? false,
      quantity: data.quantity ?? 1,
      price: data.price ?? 0,
    },
  ]);

  setProductInput("");
}

async function toggleProduct(product: Product) {
  const newStatus = !product.done;

  const { data, error } = await supabase
    .from("shopping_items")
    .update({ is_bought: newStatus })
    .eq("id", product.id)
    .eq("family_id", familyId)
    .select("id, is_bought");

  if (error) {
    console.error("Greška pri promeni proizvoda:", error);
    return;
  }

  if (!data || data.length === 0) {
    console.error("Proizvod nije pronađen ili nemate dozvolu za izmenu.");
    return;
  }

  setProducts(old =>
    old.map(p =>
      p.id === product.id ? { ...p, done: newStatus } : p
    )
  );
}

async function deleteProduct(productId: string) {
  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("id", productId)
    .eq("family_id", familyId);

  if (error) {
  console.error("GREŠKA PRI BRISANJU:", {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });
  return;
}

  setProducts(old => old.filter(p => p.id !== productId));
}

async function updateProductDetails(
  productId: string,
  changes: Partial<Pick<Product, "quantity" | "price">>
) {
  const { data, error } = await supabase
    .from("shopping_items")
    .update(changes)
    .eq("id", productId)
    .eq("family_id", familyId)
    .select("id");

  if (error) {
    console.error("Greška pri izmeni proizvoda:", error);
    return;
  }

  if (!data || data.length === 0) {
    console.error("Proizvod nije pronađen ili nemate dozvolu za izmenu.");
    return;
  }

  setProducts(old =>
    old.map(p =>
      p.id === productId ? { ...p, ...changes } : p
    )
  );
}

if (!isAuthenticated) {
  return null;
}
const weekDates = getWeekDates(plannerSelectedDate);
const selectedDayItems = plannerItems.filter(item => {
  const matchesDate =
    plannerSelectedDate >= item.start_date &&
    plannerSelectedDate <= (item.end_date || item.start_date);

  const assignedUsers = plannerAssignees
    .filter(a => a.planner_item_id === item.id)
    .map(a => a.user_id);

  const matchesAssignee =
    plannerAssigneeFilter === "all" ||
    (plannerAssigneeFilter === "unassigned"
      ? assignedUsers.length === 0
      : assignedUsers.includes(plannerAssigneeFilter));

  return matchesDate && matchesAssignee;
});

const completedPlannerOccurrences = [...plannerOccurrences]
  .filter(occurrence => occurrence.status === "completed")
  .sort((a, b) => b.start_date.localeCompare(a.start_date));
const filteredCompletedPlannerOccurrences =
  completedPlannerOccurrences.filter(occurrence => {
    const item = plannerItems.find(
      current => current.id === occurrence.planner_item_id
    );

    const title = occurrence.title_override || item?.title || "";

    const matchesSearch = title
      .toLowerCase()
      .includes(completedHistorySearch.toLowerCase().trim());

    const assignedUsers = plannerAssignees
      .filter(a => a.planner_item_id === occurrence.planner_item_id)
      .map(a => a.user_id);

    const matchesUser =
      completedHistoryUserId === "all" ||
      assignedUsers.includes(completedHistoryUserId);

    return matchesSearch && matchesUser;
  });
const weekDayNames = [
  "Pon",
  "Uto",
  "Sre",
  "Čet",
  "Pet",
  "Sub",
  "Ned",
];
  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><House size={23}/></div>
          <div>
            <strong>Porodični planer</strong>
            <span>Naš zajednički dom</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20}/>
          </button>
        </div>

        <div className="family-card">
          <div className="family-avatar"><House size={20}/></div>
          <div>
            <strong>{familyName}</strong>
            <span>Porodični prostor</span>
          </div>
        </div>

        <span className="menu-label">GLAVNI MENI</span>
        <nav>
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${active === item.id ? "active" : ""}`}
                onClick={() => { setActive(item.id); setMobileMenu(false); }}
              >
                <Icon size={19}/>
                <span>{item.id}</span>
                {item.id === "To-do lista" && pendingTasks > 0 &&
                  <small>{pendingTasks}</small>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
  <div className="profile-avatar">
    {userName.charAt(0).toUpperCase()}
  </div>
  <div>
    <strong>{userName}</strong>
    <span>Član porodice</span>
  </div>
  <Settings size={17}/>
</div>
<button className="logout-button" onClick={handleLogout}>
  <LogOut size={18} />
  <span>Odjavi se</span>
</button>
          <span className="version">PORODIČNI PLANER · 1.0</span>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu size={22}/>
          </button>
          <div className="search-box">
            <Search size={17}/>
            <input placeholder="Pretraži planer..." />
          </div>
          <div className="top-actions">
            <button className="notification-button" onClick={() => setActive("Podsetnici")}>
              <Bell size={19}/><i/>
            </button>
            <div className="top-user">
  <div className="profile-avatar">
    {userName.charAt(0).toUpperCase()}
  </div>
  <span>{userName}</span>
</div>
          </div>
        </header>

        <div className="content">
          <div className="welcome-row">
            <div>
              <span className="eyebrow">PORODIČNI PROSTOR</span>
              <h1>{active === "Pregled" ? "Dobro došli kući! 🌿" : active}</h1>
              <p>{active === "Pregled"
                ? "Sve što je važno za vašu porodicu, na jednom mestu."
                : "Organizujte porodični život jednostavno i pregledno."}</p>
            </div>
            <div className="date-pill"><CalendarDays size={17}/> 24. novembar 2026.</div>
          </div>

          {active === "Pregled" && (
            <>
              <div className="stats-grid">
                <div className="stat-card income-card dashboard-income">
                  <div className="stat-top"><span>Ukupna primanja</span><span className="stat-icon"><Wallet size={19}/></span></div>
                  <strong>{money(monthlyIncomeTotal)}</strong>
                  <span className="stat-note"><ArrowUpRight size={15}/> Zajednička primanja</span>
                </div>
                <div className="stat-card expense-card dashboard-expense">
                  <div className="stat-top"><span>Mesečni troškovi</span><span className="stat-icon"><ArrowDownRight size={19}/></span></div>
                  <strong>{money(monthlyExpenseTotal)}</strong>
                  <span className="stat-note">Evidentirani troškovi</span>
                </div>
                <div className="stat-card balance-card dashboard-balance">
                  <div className="stat-top"><span>Preostalo novca</span><span className="stat-icon"><Wallet size={19}/></span></div>
                  <strong>{money(monthlyBalance)}</strong>
                  <span className="stat-note">Stanje porodičnih finansija</span>
                </div>
              </div>

              <div className="section-heading">
                <div><h2>Vaš porodični prostor</h2><p>Sve važne aktivnosti na jednom mestu.</p></div>
              </div>

              <div className="feature-grid">
                <button className="feature-card" onClick={() => setActive("Finansije")}>
                  <div className="feature-icon green"><Wallet/></div>
                  <strong>Porodične finansije</strong>
                  <span>Primanja, troškovi i pregled budžeta</span>
                  <ArrowUpRight className="feature-arrow"/>
                </button>
                <button className="feature-card" onClick={() => setActive("Kupovina")}>
                  <div className="feature-icon orange"><ShoppingBasket/></div>
                  <strong>Spisak za kupovinu</strong>
                  <span>{pendingProducts} proizvoda čeka kupovinu</span>
                  <ArrowUpRight className="feature-arrow"/>
                </button>
                <button className="feature-card" onClick={() => setActive("To-do lista")}>
                  <div className="feature-icon blue"><ListTodo/></div>
                  <strong>To-do lista</strong>
                  <span>{pendingTasks} zadataka je u toku</span>
                  <ArrowUpRight className="feature-arrow"/>
                </button>
                <button className="feature-card" onClick={() => setActive("Podsetnici")}>
                  <div className="feature-icon purple"><Bell/></div>
                  <strong>Podsetnici</strong>
                  <span>Važni datumi i porodične obaveze</span>
                  <ArrowUpRight className="feature-arrow"/>
                </button>
              </div>

              <div className="bottom-grid">
                <div className="panel">
                  <div className="panel-heading"><div><h3>Porodične obaveze</h3><p>Šta još treba da završimo?</p></div><button onClick={() => setActive("To-do lista")}>Pogledaj sve →</button></div>
                  {tasks.slice(0, 3).map(task => (
                    <label
  className={`task-row dashboard-task-row ${task.done ? "task-done" : "task-active"}`}
  key={task.id}
>
                      <input type="checkbox" checked={task.done} onChange={() => toggleTask(task)}/>
                      <span className={task.done ? "completed" : ""}>{task.title}</span>
                      <small>{task.person}</small>
                    </label>
                  ))}
                </div>
                <div className="panel">


<div className="panel dashboard-reminders">
  <div className="panel-heading">
    <div>
      <h3>Predstojeće obaveze</h3>
      <p>Ne zaboravite važne stvari.</p>
    </div>
    <span className="reminder-heading-icon">
      <Bell size={19}/>
    </span>
  </div>

  {reminders.filter(r => !r.is_done).length === 0 ? (
    <p className="muted">
      Trenutno nema predstojećih obaveza.
    </p>
  ) : (
    [...reminders]
      .filter(r => !r.is_done)
      .sort(
        (a, b) =>
          new Date(a.remind_at).getTime() -
          new Date(b.remind_at).getTime()
      )
      .slice(0, 3)
      .map(reminder => {
        const date = new Date(reminder.remind_at);

        return (
          <div className="reminder-row dashboard-reminder" key={reminder.id}>
            <div className="reminder-date">
              <strong>
                {date.toLocaleDateString("sr-RS", {
                  day: "2-digit",
                })}
              </strong>
              <span>
                {date.toLocaleDateString("sr-RS", {
                  month: "short",
                }).replace(".", "").toUpperCase()}
              </span>
            </div>

            <div className="reminder-info">
              <strong>{reminder.title}</strong>
              <span>
                {date.toLocaleTimeString("sr-RS", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        );
      })
  )}
</div>


                </div>
              </div>
            </>
          )}

          {active === "To-do lista" && (
            <div className="panel full-panel">
              <div className="panel-heading"><div><h3>Porodična To-do lista</h3><p>Dodajte obaveze i pratite njihov napredak.</p></div><span className="count-pill">{pendingTasks} aktivnih</span></div>
              <form className="add-row" onSubmit={e => {e.preventDefault();addTask();}}>
                <input value={taskInput} onChange={e => setTaskInput(e.target.value)} placeholder="Unesite novi zadatak..."/>
                <button type="submit"><Plus size={17}/> Dodaj zadatak</button>
              </form>
             {tasks.map(task => (
  <div className="list-row" key={task.id}>
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => toggleTask(task)}
      />
      <span className={task.done ? "completed" : ""}>
        {task.title}
      </span>
    </label>
    <small>{task.person}</small>
    <button
      className="delete-button"
      onClick={() => deleteTask(task.id)}
    >
      <Trash2 size={16}/>
    </button>
  </div>
))}
            </div>
          )}

          
{active === "Kupovina" && (
  <div className="panel full-panel">
    <div className="panel-heading">
      <div>
        <h3>Zajednički spisak za kupovinu</h3>
        <p>Spisak dostupan celoj porodici.</p>
      </div>
      <span className="count-pill">{pendingProducts} preostalo</span>
    </div>
    <div style={{
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "12px",
  marginBottom: "20px"
}}>
  <div className="panel">
    <p>Ukupno</p>
    <h3>{totalShopping.toFixed(2)} дин.</h3>
  </div>

  <div className="panel">
    <p>Kupljeno</p>
    <h3>{boughtShopping.toFixed(2)} дин.</h3>
  </div>

  <div className="panel">
    <p>Preostalo</p>
    <h3>{pendingShopping.toFixed(2)} дин.</h3>
  </div>
</div>

    <form className="add-row" onSubmit={e => {e.preventDefault();addProduct();}}>
      <input
        value={productInput}
        onChange={e => setProductInput(e.target.value)}
        placeholder="Dodajte proizvod..."
      />
      <button type="submit"><Plus size={17}/> Dodaj proizvod</button>
    </form>

    {products.map(product => (
      <div className="list-row" key={product.id}>
        <label>
          <input
            type="checkbox"
            checked={product.done}
            onChange={() => toggleProduct(product)}
          />
          <span className={product.done ? "completed" : ""}>
            {product.title}
          </span>
        </label>

        <div style={{display: "flex", gap: "8px", alignItems: "center"}}>
          <input
            type="number"
            min="1"
            step="1"
            value={product.quantity}
            title="Količina"
            style={{width: "65px"}}
            onChange={e => {
              const value = Number(e.target.value);
              if (value >= 1) {
                updateProductDetails(product.id, {quantity: value});
              }
            }}
          />

          <input
            type="number"
            min="0"
            step="0.01"
            value={product.price}
            title="Cena po komadu"
            style={{width: "90px"}}
            onChange={e => {
              const value = Number(e.target.value);
              if (value >= 0) {
                updateProductDetails(product.id, {price: value});
              }
            }}
          />

          <span>
            {(product.quantity * product.price).toFixed(2)} дин.
          </span>

          <button
            className="delete-button"
            onClick={() => deleteProduct(product.id)}
          >
            <Trash2 size={16}/>
          </button>
        </div>
      </div>
    ))}
  </div>
)}

{active === "Planer" && (
  <section className="content-section">
    <div className="section-header">
      <div>
        <h2>Planer</h2>
        <p className="muted">
          Sve porodične obaveze, događaji i zadaci na jednom mestu.
        </p>
      </div>

      <button
        className="primary-button"
        onClick={() => setShowPlannerForm(true)}
      >
        <Plus size={18} />
        Dodaj novu obavezu
      </button>
    </div>

    <div className="stats-grid">
      <div className="stat-card">
        <span className="muted">Ukupno obaveza</span>
        <strong>{plannerItems.length}</strong>
      </div>

      <div className="stat-card">
        <span className="muted">Termini u kalendaru</span>
        <strong>{plannerOccurrences.length}</strong>
      </div>
    </div>
<div className="content-card">
  <div className="section-header">
    <div>
      <h3>Kalendar</h3>
      <p className="muted">
  {plannerSelectedDate
    ? new Date(`${plannerSelectedDate}T12:00:00`).toLocaleDateString(
        "sr-RS",
        plannerView === "Mesec"
          ? { month: "long", year: "numeric" }
          : { day: "numeric", month: "long", year: "numeric" }
      )
    : ""}
</p>
      <p className="muted">Izaberi dan za pregled obaveza.</p>
    </div>
    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
  {["Dan", "Nedelja", "Mesec"].map(view => (
    <button
      key={view}
      type="button"
      onClick={() => setPlannerView(view)}
      style={{
        padding: "7px 12px",
        borderRadius: "8px",
        border: plannerView === view
          ? "1px solid #28764b"
          : "1px solid #e5e7eb",
        background: plannerView === view ? "#e8f5ec" : "white",
        color: "#24352b",
        cursor: "pointer",
      }}
    >
      {view}
    </button>
  ))}
</div>
<button
  type="button"
  onClick={() => {
    const today = getLocalDateString(new Date());
    setPlannerSelectedDate(today);
  }}
>
  Danas
</button>
    <div style={{ display: "flex", gap: "8px" }}>
      <button
        type="button"
        onClick={() => {
          const date = new Date(`${plannerSelectedDate}T12:00:00`);
          if (plannerView === "Mesec") {
  date.setMonth(date.getMonth() - 1);
} else if (plannerView === "Dan") {
  date.setDate(date.getDate() - 1);
} else {
  date.setDate(date.getDate() - 7);
}
          setPlannerSelectedDate(getLocalDateString(date));
        }}
      >
        ←
      </button>

      <button
        type="button"
        onClick={() => {
          const date = new Date(`${plannerSelectedDate}T12:00:00`);
          if (plannerView === "Mesec") {
  date.setMonth(date.getMonth() + 1);
} else if (plannerView === "Dan") {
  date.setDate(date.getDate() + 1);
} else {
  date.setDate(date.getDate() + 7);
}
          setPlannerSelectedDate(getLocalDateString(date));
        }}
      >
        →
      </button>
    </div>
  </div>

  <div
    style={{
      display: "grid",
      gridTemplateColumns:
  plannerView === "Dan"
    ? "minmax(0, 1fr)"
    : plannerView === "Mesec"
    ? "repeat(7, minmax(0, 1fr))"
    : "repeat(7, minmax(0, 1fr))",
      gap: "8px",
      marginTop: "20px",
    }}
  >
    {plannerView !== "Dan" && (
  <div
    style={{
      gridColumn: "1 / -1",
      display: "grid",
      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
      gap: "8px",
      textAlign: "center",
      marginBottom: "4px",
    }}
  >
    {["Pon", "Uto", "Sre", "Čet", "Pet", "Sub", "Ned"].map(day => (
      <strong
        key={day}
        style={{ fontSize: "12px", color: "#718078" }}
      >
        {day}
      </strong>
    ))}
  </div>
)}
    {(plannerView === "Dan"
  ? [plannerSelectedDate]
  : plannerView === "Mesec"
  ? (() => {
      const year = Number(plannerSelectedDate.slice(0, 4));
      const month = Number(plannerSelectedDate.slice(5, 7));

      const firstDay = new Date(year, month - 1, 1);
      const mondayOffset = (firstDay.getDay() + 6) % 7;

      const daysInMonth = new Date(year, month, 0).getDate();

      return Array.from(
        {
          length: Math.ceil((mondayOffset + daysInMonth) / 7) * 7,
        },
        (_, index) => {
          const day = index - mondayOffset + 1;
          const date = new Date(year, month - 1, day);

          return getLocalDateString(date);
        }
      );
        })()
  : weekDates
).map((date, index) => {
      const hasItems = plannerItems.some(item =>
        date >= item.start_date &&
        date <= (item.end_date || item.start_date)
      );

      const isSelected = date === plannerSelectedDate;
      const isCurrentMonth =
  date.slice(0, 7) === plannerSelectedDate.slice(0, 7);

      return (
        <button
          key={date}
          type="button"
          onClick={() => setPlannerSelectedDate(date)}
          style={{
            padding: "12px 4px",
            borderRadius: "12px",
            border: isSelected
              ? "2px solid #28764b"
              : "1px solid #e5e7eb",
            background: isSelected ? "#e8f5ec" : "white",
            color: isCurrentMonth ? "#24352b" : "#aeb8b0",
opacity: isCurrentMonth ? 1 : 0.55,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: "12px" }}>
            {new Date(`${date}T12:00:00`).toLocaleDateString("sr-RS", {
  weekday: "short",
})}
          </span>

          <strong style={{ fontSize: "18px" }}>
            {new Date(`${date}T12:00:00`).getDate()}
          </strong>

          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: hasItems ? "#28764b" : "transparent",
            }}
          />
        </button>
      );
    })}
  </div>
</div>
{showPlannerForm && (
  <div className="content-card">
    <div className="section-header">
      <h3>Nova obaveza</h3>
      <button
        type="button"
        onClick={() => setShowPlannerForm(false)}
      >
        <X size={18} />
      </button>
    </div>

    <div className="form-group">
      <label>Naziv obaveze</label>
      <input
        type="text"
        value={plannerTitle}
        onChange={e => setPlannerTitle(e.target.value)}
        placeholder="Npr. Plaćanje računa"
      />
    </div>

    <div className="form-group">
      <label>Vrsta</label>
      <select
        value={plannerType}
        onChange={e => setPlannerType(e.target.value)}
      >
        <option value="task">Zadatak</option>
        <option value="obligation">Redovna obaveza</option>
        <option value="event">Događaj</option>
      </select>
    </div>

    <div className="form-group">
      <label>Datum</label>
      <input
        type="date"
        value={plannerStartDate}
        onChange={e => setPlannerStartDate(e.target.value)}
      />
    </div>
    <div className="form-group">
      <label>
        <input
          type="checkbox"
          checked={plannerIsRecurring}
          onChange={e => setPlannerIsRecurring(e.target.checked)}
        />
        Ponavljanje obaveze
      </label>
    </div>

    {plannerIsRecurring && (
      <>
        <div className="form-group">
          <label>Učestalost ponavljanja</label>
          <select
            value={plannerRecurrenceType}
            onChange={e => setPlannerRecurrenceType(e.target.value)}
          >
            <option value="daily">Svaki dan</option>
            <option value="weekly">Svake nedelje</option>
            <option value="monthly">Svakog meseca</option>
            <option value="yearly">Svake godine</option>
          </select>
        </div>

        <div className="form-group">
          <label>Ponavljaj do datuma</label>
          <input
            type="date"
            value={plannerRecurrenceEndDate}
            min={plannerStartDate}
            onChange={e => setPlannerRecurrenceEndDate(e.target.value)}
          />
        </div>
      </>
    )}
    <div className="form-group">
      <label>
        <input
          type="checkbox"
          checked={plannerAllDay}
          onChange={e => setPlannerAllDay(e.target.checked)}
        />
        Ceo dan
      </label>
    </div>

    {!plannerAllDay && (
      <div className="form-row">
        <div className="form-group">
          <label>Početak</label>
          <input
            type="time"
            value={plannerStartTime}
            onChange={e => setPlannerStartTime(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Završetak</label>
          <input
            type="time"
            value={plannerEndTime}
            onChange={e => setPlannerEndTime(e.target.value)}
          />
        </div>
      </div>
    )}

    <div className="form-group">
      <label>Opis (opciono)</label>
      <textarea
        value={plannerDescription}
        onChange={e => setPlannerDescription(e.target.value)}
        placeholder="Dodatne informacije..."
      />
    </div>

    <div className="form-group">
      <label>Zaduženi članovi porodice</label>

      {familyMembers.map(member => (
        <label key={member.user_id}>
          <input
            type="checkbox"
            checked={plannerAssignedUsers.includes(member.user_id)}
            onChange={e => {
              setPlannerAssignedUsers(current =>
                e.target.checked
                  ? [...current, member.user_id]
                  : current.filter(id => id !== member.user_id)
              );
            }}
          />
          {member.full_name}
        </label>
      ))}
    </div>

    <button
  type="button"
  className="primary-button"
  disabled={!plannerTitle.trim()}
  onClick={() => savePlannerItem()}
>
  Sačuvaj obavezu
</button>
  </div>
)}

    <div className="content-card">
      <h3>
  Obaveze za {plannerSelectedDate
    ? new Date(`${plannerSelectedDate}T12:00:00`).toLocaleDateString("sr-RS", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "izabrani dan"}
</h3>

<div className="form-group">
  <select
    value={plannerAssigneeFilter}
    onChange={e => setPlannerAssigneeFilter(e.target.value)}
  >
    <option value="all">Svi članovi porodice</option>
    <option value="unassigned">Nedodeljene obaveze</option>
    {familyMembers.map(member => (
      <option key={member.user_id} value={member.user_id}>
        {member.full_name || "Nepoznato ime"}
      </option>
    ))}
  </select>
</div>

      {plannerLoading ? (
        <p className="muted">Učitavanje planera...</p>
      ) : selectedDayItems.length === 0 ? (
        <p className="muted">
          Još nema unetih obaveza. Dodaj prvu obavezu u planer.
        </p>
      ) : (
        <div className="transaction-list">
          {selectedDayItems.map(item => (
            <div className="transaction-item" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p className="muted">
                  {item.start_date}
                  {item.start_time ? ` · ${item.start_time.slice(0, 5)}` : ""}
                </p>
                <p className="muted">
                  Zaduženi: {
                    plannerAssignees
                      .filter(a => a.planner_item_id === item.id)
                      .map(a =>
                        familyMembers.find(m => m.user_id === a.user_id)?.full_name
                        ?? "Nepoznato ime"
                      )
                      .join(", ") || "Nije dodeljeno"
                  }
                </p>
              </div>

              <span className="muted">
                {item.item_type === "task"
                  ? "Zadatak"
                  : item.item_type === "event"
                  ? "Događaj"
                  : "Obaveza"}
              </span>
              {(() => {
  const occurrence = plannerOccurrences.find(
    o =>
      o.planner_item_id === item.id &&
      o.original_start_date === item.start_date
  );

  if (!occurrence) return null;

  return (
    <button
      type="button"
      onClick={() =>
        completePlannerOccurrence(
          occurrence.id,
          occurrence.status === "completed" ? "scheduled" : "completed"
        )
      }
      className="primary-button"
    >
      {occurrence.status === "completed"
        ? "↩ Vrati u planirane"
        : "Označi kao završeno"}
    </button>
  );
})()}
            </div>
          ))}
        </div>
      )}
    </div>
        <div className="content-card">
      <h3>Istorija završenih obaveza</h3>

      <div className="form-group">
  <input
    type="text"
    placeholder="Pretraži po nazivu obaveze..."
    value={completedHistorySearch}
    onChange={e => setCompletedHistorySearch(e.target.value)}
  />

  <select
    value={completedHistoryUserId}
    onChange={e => setCompletedHistoryUserId(e.target.value)}
  >
    <option value="all">Svi članovi porodice</option>
    {familyMembers.map(member => (
      <option key={member.user_id} value={member.user_id}>
        {member.full_name || "Nepoznato ime"}
      </option>
    ))}
  </select>
</div>

      {filteredCompletedPlannerOccurrences.length === 0 ? (
        <p className="muted">
          {completedPlannerOccurrences.length === 0
            ? "Još nema završenih obaveza."
            : "Nema završenih obaveza koje odgovaraju filterima."}
        </p>
      ) : (
        <div className="transaction-list">
          {filteredCompletedPlannerOccurrences.map(occurrence => {
            const item = plannerItems.find(
              current => current.id === occurrence.planner_item_id
            );

            if (!item) return null;

            return (
              <div className="transaction-item" key={occurrence.id}>
                <div>
                  <strong>{occurrence.title_override || item.title}</strong>
                  <p className="muted">
                    {occurrence.start_date}
                    {occurrence.start_time
                      ? ` · ${occurrence.start_time.slice(0, 5)}`
                      : ""}
                  </p>
                                    <p className="muted">
                    Završeno: {
                      occurrence.completed_at
                        ? new Date(occurrence.completed_at).toLocaleString("sr-RS", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Vreme nije zabeleženo"
                    }
                  </p>
                  <p className="muted">
                    Zaduženi: {
                      plannerAssignees
                        .filter(a => a.planner_item_id === item.id)
                        .map(a =>
                          familyMembers.find(m => m.user_id === a.user_id)?.full_name
                          ?? "Nepoznato ime"
                        )
                        .join(", ") || "Nije dodeljeno"
                    }
                  </p>
                </div>

                <span className="muted">✓ Završeno</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
    {showConflictModal && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      padding: "20px",
    }}
  >
    <div
      style={{
        background: "white",
        borderRadius: "18px",
        padding: "28px",
        width: "100%",
        maxWidth: "550px",
        maxHeight: "85vh",
        overflowY: "auto",
      }}
    >
      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
        <div style={{ fontSize: "28px" }}>⚠️</div>
        <div>
          <h2 style={{ margin: 0 }}>Preklapanje obaveza</h2>
          <p className="muted">
            Pronašli smo termine koji se preklapaju.
          </p>
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        {plannerConflicts.map((conflict, index) => (
          <div
            key={index}
            style={{
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "12px",
            }}
          >
            <strong>Preklapanje {index + 1}</strong>
            <pre
              style={{
                whiteSpace: "pre-wrap",
                fontFamily: "inherit",
                fontSize: "14px",
                lineHeight: 1.6,
                marginBottom: 0,
              }}
            >
              {conflict}
            </pre>
          </div>
        ))}
      </div>

      <p className="muted">
        Možeš promeniti termin ili ipak sačuvati novu obavezu.
      </p>

      <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
        <button
          type="button"
          onClick={() => setShowConflictModal(false)}
        >
          Vrati se
        </button>

        <button
          type="button"
          className="primary-button"
          onClick={() => savePlannerItem(true)}
        >
          Ipak sačuvaj
        </button>
      </div>
    </div>
  </div>
)}
  </section>
)}
          

{active === "Finansije" && (
  <div className="panel full-panel">
    <h3>Porodične finansije</h3>

    <div className="finance-tabs">
  <button
    className={financeTab === "Pregled" ? "active" : ""}
    onClick={() => setFinanceTab("Pregled")}
  >
    Pregled finansija
  </button>

  <button
    className={financeTab === "Budžet" ? "active" : ""}
    onClick={() => setFinanceTab("Budžet")}
  >
    Budžet
  </button>
</div>

{financeTab === "Budžet" && (
  <div className="budget-section">
    <h3>Mesečni porodični budžet</h3>

    <div className="month-selector">
      <label htmlFor="budget-month">Izaberi mesec:</label>

      <select
        id="budget-month"
        className="month-select"
        value={budgetMonth}
        onChange={e => setBudgetMonth(e.target.value)}
      >
        {budgetMonthOptions.map(month => (
          <option key={month.value} value={month.value}>
            {month.label}
          </option>
        ))}
      </select>
    </div>


    <div className="budget-summary">
      <div className="budget-summary-card">
        <p>Planirani budžet</p>
        <h3>
          {money(
            budgets
              .filter(item => item.month?.startsWith(budgetMonth))
              .reduce((sum, item) => sum + Number(item.amount), 0)
          )}
        </h3>
      </div>

      <div className="budget-summary-card">
        <p>Ukupno potrošeno</p>
        <h3>
          {money(
            expenses
              .filter(item => item.spent_at?.startsWith(budgetMonth))
              .reduce((sum, item) => sum + Number(item.amount), 0)
          )}
        </h3>
      </div>

      <div className="budget-summary-card">
        <p>Preostalo</p>
        <h3 className={
          budgets
            .filter(item => item.month?.startsWith(budgetMonth))
            .reduce((sum, item) => sum + Number(item.amount), 0)
          -
          expenses
            .filter(item => item.spent_at?.startsWith(budgetMonth))
            .reduce((sum, item) => sum + Number(item.amount), 0) < 0
            ? "budget-negative"
            : "budget-positive"
        }>
          {money(
            budgets
              .filter(item => item.month?.startsWith(budgetMonth))
              .reduce((sum, item) => sum + Number(item.amount), 0)
            -
            expenses
              .filter(item => item.spent_at?.startsWith(budgetMonth))
              .reduce((sum, item) => sum + Number(item.amount), 0)
          )}
        </h3>
      </div>
    </div>


    <form
  className="budget-form"
  onSubmit={e => {
    e.preventDefault();
    addBudget();
  }}
>
  <h3>Dodaj kategoriju budžeta</h3>

  <select
    value={budgetCategory}
    onChange={e => setBudgetCategory(e.target.value)}
  >
    <option value="Računi">Računi</option>
    <option value="Hrana">Hrana</option>
    <option value="Gorivo">Gorivo</option>
    <option value="Zabava">Zabava</option>
    <option value="Ostalo">Ostalo</option>
  </select>

  <input
    type="number"
    min="0.01"
    step="0.01"
    placeholder="Planirani iznos (RSD)"
    value={budgetAmount}
    onChange={e => setBudgetAmount(e.target.value)}
    required
  />

  <textarea
    placeholder="Napomena (npr. struja 5.000, grejanje 8.000...)"
    value={budgetNote}
    onChange={e => setBudgetNote(e.target.value)}
  />

  <button type="submit">Sačuvaj budžet</button>
</form>
<div className="budget-category-list">
  <h3>Pregled kategorija</h3>

  {budgets.filter(item =>
    item.month?.startsWith(budgetMonth)
  ).length === 0 ? (
    <p className="muted">
      Još nema unetih kategorija za ovaj mesec.
    </p>
  ) : (
    budgets
      .filter(item => item.month?.startsWith(budgetMonth))
      .map(budget => {
        const spent = expenses
          .filter(expense =>
            expense.category === budget.category &&
            expense.spent_at?.startsWith(budgetMonth)
          )
          .reduce(
            (sum, expense) => sum + Number(expense.amount),
            0
          );

        const remaining = Number(budget.amount) - spent;
        const progress = Math.min(
          (spent / Number(budget.amount)) * 100,
          100
        );

        return (
          <div className="budget-category-card" key={budget.id}>
            <div className="budget-category-header">
              <strong>{budget.category}</strong>
              <strong>{money(Number(budget.amount))}</strong>
            </div>

            <div className="budget-progress">
              <div
                className="budget-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="budget-category-details">
              <span>Potrošeno: {money(spent)}</span>
              <strong>
                Preostalo: {money(remaining)}
              </strong>
            </div>

            {budget.note && <p>{budget.note}</p>}
          </div>
        );
      })
  )}
</div>
  </div>
)}

{financeTab === "Pregled" && (
  <>
    <div className="month-selector">

  <select
  id="finance-month"
  className="month-select"
  value={selectedMonth}
  onChange={e => setSelectedMonth(e.target.value)}
>
  {monthOptions.map(month => (
    <option key={month.value} value={month.value}>
      {month.label}
    </option>
  ))}
</select>
</div>



    
<div className="finance-summary">
  <div className="panel income-card">
    <p>Ukupna primanja</p>
    <h3>{money(monthlyIncomeTotal)}</h3>
  </div>

  <div className="panel expense-card">
    <p>Mesečni troškovi</p>
    <h3>{money(monthlyExpenseTotal)}</h3>
  </div>

  <div className="panel balance-card">
    <p>Preostalo</p>
    <h3>{money(monthlyBalance)}</h3>
  </div>
</div>

<h3>Troškovi po kategorijama</h3>

<div className="finance-category-grid">
  <div className="panel">
    <h3>Pregled po kategorijama</h3>

    {categoryEntries.length === 0 ? (
      <p className="muted">
        Nema troškova za izabrani mesec.
      </p>
    ) : (
      <table className="finance-category-table">
        <thead>
          <tr>
            <th>Kategorija</th>
            <th>Iznos</th>
          </tr>
        </thead>

        <tbody>
          {categoryEntries.map(([category, amount]) => (
            <tr key={category}>
              <td>{category}</td>
              <td>{money(Number(amount))}</td>
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr>
            <th>Ukupno</th>
            <th>{money(monthlyExpenseTotal)}</th>
          </tr>
        </tfoot>
      </table>
    )}
  </div>

  <div className="panel">
    <h3>Raspodela troškova</h3>

    {categoryEntries.length === 0 ? (
      <p className="muted">
        Nema troškova za izabrani mesec.
      </p>
    ) : (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={categoryEntries.map(([category, amount]) => ({
              name: category,
              value: amount,
            }))}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {categoryEntries.map((entry, index) => (
              <Cell
                key={entry[0]}
                fill={[
  "#65a982",
  "#dc8585",
  "#d6a85f",
  "#829bba",
  "#9b8bb8",
  "#7eb9b0",
  "#c58fa8",
  "#a3ad78",
  "#89949e",
][index % 9]}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value) => money(Number(value))}
          />

          <Legend
  verticalAlign="bottom"
  align="center"
  iconType="circle"
  wrapperStyle={{
    fontSize: "12px",
    paddingTop: "15px",
  }}
/>
        </PieChart>
      </ResponsiveContainer>
    )}
  </div>
</div>


<div className="finance-forms">

  {/* Dodavanje prihoda */}
  <div className="finance-form-card">
    <h3>Dodaj prihod</h3>

    <form
      className="add-row"
      onSubmit={e => {
        e.preventDefault();
        addIncome();
      }}
    >
      <input
        value={incomeTitle}
        onChange={e => setIncomeTitle(e.target.value)}
        placeholder="Naziv prihoda..."
      />

      <input
        type="number"
        min="0.01"
        step="0.01"
        value={incomeAmount}
        onChange={e => setIncomeAmount(e.target.value)}
        placeholder="Iznos u RSD..."
      />

      <select
        value={incomeCategory}
        onChange={e => setIncomeCategory(e.target.value)}
      >
        <option value="Plata">Plata</option>
        <option value="Dodatni prihod">Dodatni prihod</option>
        <option value="Honorar">Honorar</option>
        <option value="Poklon">Poklon</option>
        <option value="Ostalo">Ostalo</option>
      </select>

      <button type="submit">Dodaj prihod</button>
    </form>
  </div>

  {/* Dodavanje troškova */}
  <div className="finance-form-card">
    <h3>Dodaj trošak</h3>

    <form
      className="add-row"
      onSubmit={e => {
        e.preventDefault();
        addExpense();
      }}
    >
      <input
        value={expenseTitle}
        onChange={e => setExpenseTitle(e.target.value)}
        placeholder="Naziv troška..."
      />

      <input
        type="number"
        min="0.01"
        step="0.01"
        value={expenseAmount}
        onChange={e => setExpenseAmount(e.target.value)}
        placeholder="Iznos u RSD..."
      />

      <select
        value={expenseCategory}
        onChange={e => setExpenseCategory(e.target.value)}
      >
        <option value="Hrana">Hrana</option>
        <option value="Računi">Računi</option>
        <option value="Gorivo">Gorivo</option>
        <option value="Deca">Deca</option>
        <option value="Zdravlje">Zdravlje</option>
        <option value="Stanovanje">Stanovanje</option>
        <option value="Kupovina">Kupovina</option>
        <option value="Zabava">Zabava</option>
        <option value="Ostalo">Ostalo</option>
      </select>

      <button type="submit">Dodaj trošak</button>
    </form>
  </div>

</div>

{/* Istorije prihoda i troškova */}
<div className="finance-history-grid">

  {/* Istorija prihoda */}
  <div className="finance-history-card income-history">
    <h3>Istorija prihoda</h3>

    <div className="transaction-list">
      {monthlyIncomes.length === 0 ? (
        <p className="muted">
          Još nema evidentiranih prihoda za ovaj mesec.
        </p>
      ) : (
        monthlyIncomes.map(income => (
          <div className="transaction-item" key={income.id}>
            <div>
              <strong>{income.title}</strong>
              <p className="muted">
                {income.category} · {income.received_at}
              </p>
            </div>

            <strong>{money(Number(income.amount))}</strong>

            <button
              type="button"
              onClick={() => deleteIncome(income.id)}
            >
              Obriši
            </button>
          </div>
        ))
      )}
    </div>
  </div>

  {/* Istorija troškova */}
  <div className="finance-history-card expense-history">
    <h3>Istorija troškova</h3>

    <div className="transaction-list">
      {monthlyExpenses.length === 0 ? (
        <p className="muted">
          Još nema evidentiranih troškova za ovaj mesec.
        </p>
      ) : (
        monthlyExpenses.map(expense => (
          <div className="transaction-item" key={expense.id}>
            <div>
              <strong>{expense.title}</strong>
              <p className="muted">
                {expense.category} · {expense.spent_at}
              </p>
            </div>

            <strong>{money(Number(expense.amount))}</strong>

            <button
              type="button"
              onClick={() => deleteExpense(expense.id)}
            >
              Obriši
            </button>
          </div>
        ))
      )}
    </div>
  </div>

</div>
</>
)}
</div>
)}
        
{active === "Podsetnici" && (
  <div className="panel full-panel">
    <div className="panel-heading">
      <div>
        <h3>Porodični podsetnici</h3>
        <p>Dodajte važne datume i porodične obaveze.</p>
      </div>
      <span className="count-pill">
        {reminders.filter(r => !r.is_done).length} aktivnih
      </span>
    </div>

    <form
      className="add-row"
      onSubmit={e => {
        e.preventDefault();
        addReminder();
      }}
    >
      <input
        value={reminderInput}
        onChange={e => setReminderInput(e.target.value)}
        placeholder="Naziv podsetnika..."
      />

      <input
        type="date"
        value={reminderDate}
        onChange={e => setReminderDate(e.target.value)}
        required
      />

      <input
        type="time"
        value={reminderTime}
        onChange={e => setReminderTime(e.target.value)}
        required
      />

      <button type="submit">
        <Plus size={17}/> Dodaj podsetnik
      </button>
    </form>

    {reminders.length === 0 ? (
      <p className="muted">
        Još nema sačuvanih podsetnika.
      </p>
    ) : (
      reminders.map(reminder => (
  <div className="list-row" key={reminder.id}>
    <div>
      <strong
        style={{
          textDecoration: reminder.is_done ? "line-through" : "none",
          opacity: reminder.is_done ? 0.6 : 1,
        }}
      >
        {reminder.title}
      </strong>

      <p className="muted">
        {new Date(reminder.remind_at).toLocaleString("sr-RS", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    </div>

<div className="reminder-actions">
  <button
    type="button"
    className="reminder-complete"
    onClick={() => toggleReminder(reminder)}
  >
    {!reminder.is_done && <Check size={15} />}
    {reminder.is_done ? "Vrati" : "Završi"}
  </button>

  <button
    type="button"
    className="reminder-delete"
    onClick={() => deleteReminder(reminder.id)}
  >
    <Trash2 size={15} />
    Obriši
  </button>
</div>
  </div>
))
    )}

  </div>
)}


          {active === "Porodica" && (
            <div className="panel full-panel"><h3>Porodica</h3><p>
  Pregled članova vaše porodice i njihovih naloga.
</p>


<div className="family-invite-card">
  <div>
    <span className="muted">Porodični pristupni kod</span>
    <h2>{familyInviteCode || "Učitavanje..."}</h2>
    <p className="muted">
      Podelite ovaj kod sa osobama koje želite da pozovete u porodicu.
    </p>
  </div>

  <button
  onClick={() => {
    navigator.clipboard.writeText(familyInviteCode);
  }}
  disabled={!familyInviteCode}
>
  <Copy size={16} />
  Kopiraj kod
</button>
</div>


{active === "Porodica" && !familyId && (
  <div className="panel">
    <h3>Pridruži se porodici</h3>
    <p className="muted">
      Unesi pristupni kod porodice kojoj želiš da se pridružiš.
    </p>

    <div className="form-row">
      <input
        type="text"
        placeholder="Unesi pristupni kod..."
        value={inviteCode}
        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
      />

      <button
        onClick={handleJoinFamily}
        disabled={joiningFamily}
      >
        {joiningFamily ? "Povezivanje..." : "Pridruži se"}
      </button>
    </div>

    {joinMessage && (
      <p className="muted">{joinMessage}</p>
    )}
  </div>
)}

{familyMembers.length === 0 ? (
  <p className="muted">Još nema članova porodice.</p>
) : (
  familyMembers.map((member) => (
    <div className="family-member" key={member.id}>
      <CircleUserRound/>
      <div>
        <strong>{member.full_name}</strong>
        <span>
          {member.role === "owner"
            ? "Administrator porodice"
            : "Član porodice"}
        </span>
      </div>
    </div>
  ))
)}</div>
          )}

          <footer>Porodični planer <span>•</span> Organizujemo život zajedno 🌿</footer>
        </div>
      </section>
    </main>
  );
}
