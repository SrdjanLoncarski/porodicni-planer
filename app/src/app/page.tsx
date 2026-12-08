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

const navigation = [
  { id: "Pregled", icon: House },
  { id: "Finansije", icon: Wallet },
  { id: "Kupovina", icon: ShoppingBasket },
  { id: "To-do lista", icon: ListTodo },
  { id: "Podsetnici", icon: Bell },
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
