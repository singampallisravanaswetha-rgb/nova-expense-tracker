
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  FiActivity,
  FiArrowDownRight,
  FiArrowUpRight,
  FiBarChart2,
  FiCalendar,
  FiCreditCard,
  FiEdit2,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiShield,
  FiTrash2,
  FiTrendingUp,
  FiX,
  FiUser,
  FiLock,
  FiMail,
  FiMoon,
FiSun
} from "react-icons/fi";

import { FaWallet } from "react-icons/fa";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Other"
];

const COLORS = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
  "#64748b"
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const today = () => new Date().toISOString().slice(0, 10);

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("nova_token") || ""
  );
  const [darkMode, setDarkMode] = useState(
  localStorage.getItem("nova_theme") === "dark"
);

const toggleTheme = () => {
  setDarkMode((current) => {
    const next = !current;
    localStorage.setItem("nova_theme", next ? "dark" : "light");
    return next;
  });
};

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nova_user") || "null"
      );
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");

  // Profile Settings
  const [showProfile, setShowProfile] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: ""
  });

  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [accountCreatedAt, setAccountCreatedAt] = useState("");


  // Monthly budget state
  const [budget, setBudget] = useState(null);
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetError, setBudgetError] = useState("");
  const [budgetMessage, setBudgetMessage] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [expenseForm, setExpenseForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: today(),
    description: ""
  });

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  // Load expenses
  const loadExpenses = async () => {
    if (!token) return;

    setLoading(true);
    setPageError("");

    try {
      const response = await axios.get(
        `${API}/expenses`,
        { headers }
      );

      const rows = Array.isArray(response.data)
        ? response.data
        : response.data.expenses || [];

      setExpenses(rows);
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to load expenses. Please check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load the current month's budget
  const loadBudget = async () => {
    if (!token) return;

    setBudgetLoading(true);
    setBudgetError("");

    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const response = await axios.get(
        `${API}/budgets/${month}/${year}`,
        { headers }
      );

      setBudget(response.data || null);

      setBudgetAmount(
        response.data?.amount
          ? String(response.data.amount)
          : ""
      );
    } catch (error) {
      setBudgetError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to load monthly budget."
      );
    } finally {
      setBudgetLoading(false);
    }
  };

  // Save or update the current month's budget
  const saveBudget = async (event) => {
    event.preventDefault();

    setBudgetError("");
    setBudgetMessage("");

    const amount = Number(budgetAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetError(
        "Please enter a budget amount greater than zero."
      );
      return;
    }

    setBudgetSaving(true);

    try {
      const now = new Date();

      const response = await axios.post(
        `${API}/budgets`,
        {
          month: now.getMonth() + 1,
          year: now.getFullYear(),
          amount
        },
        { headers }
      );

      setBudget(response.data.budget);

      setBudgetAmount(
        String(response.data.budget.amount)
      );

      setBudgetMessage(
        "Monthly budget saved successfully."
      );
    } catch (error) {
      setBudgetError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Could not save monthly budget."
      );
    } finally {
      setBudgetSaving(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadExpenses();
      loadBudget();
    }
  }, [token]);

  // Login and Register
  const handleAuth = async (event) => {
    event.preventDefault();

    setAuthError("");
    setAuthLoading(true);

    try {
      const endpoint =
        authMode === "login" ? "login" : "register";

      const payload =
        authMode === "login"
          ? {
              email: authForm.email,
              password: authForm.password
            }
          : authForm;

      const response = await axios.post(
        `${API}/auth/${endpoint}`,
        payload
      );

      if (authMode === "register") {
        setAuthMode("login");

        setAuthForm({
          name: "",
          email: authForm.email,
          password: ""
        });

        setAuthError(
          "Account created successfully. Please log in."
        );
      } else {
        const receivedToken = response.data.token;

        if (!receivedToken) {
          throw new Error(
            "Login response did not contain a token."
          );
        }

        const receivedUser = response.data.user || {
          name: authForm.email.split("@")[0],
          email: authForm.email
        };

        localStorage.setItem(
          "nova_token",
          receivedToken
        );

        localStorage.setItem(
          "nova_user",
          JSON.stringify(receivedUser)
        );

        setToken(receivedToken);
        setUser(receivedUser);
      }
    } catch (error) {
      setAuthError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Authentication failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Load Profile
  const loadProfile = async () => {
    setProfileLoading(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const response = await axios.get(
        `${API}/auth/profile`,
        { headers }
      );

      const profile = response.data.user;

      setProfileForm({
        name: profile.name || "",
        email: profile.email || ""
      });

      setAccountCreatedAt(profile.createdAt || "");

      setUser(profile);

      localStorage.setItem(
        "nova_user",
        JSON.stringify(profile)
      );
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
        "Unable to load profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Open Profile Settings
  const openProfile = async () => {
    setShowProfile(true);
    setPasswordForm({
      currentPassword: "",
      newPassword: ""
    });
    setPasswordError("");
    setPasswordMessage("");

    await loadProfile();
  };

  // Update Personal Information
  const updateProfile = async (event) => {
    event.preventDefault();

    setProfileError("");
    setProfileMessage("");

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileError("Name and email are required.");
      return;
    }

    setProfileSaving(true);

    try {
      const response = await axios.put(
        `${API}/auth/profile`,
        {
          name: profileForm.name,
          email: profileForm.email
        },
        { headers }
      );

      const updatedUser = response.data.user;

      setUser(updatedUser);

      localStorage.setItem(
        "nova_user",
        JSON.stringify(updatedUser)
      );

      setProfileForm({
        name: updatedUser.name,
        email: updatedUser.email
      });

      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };

  // Change Password
  const updatePassword = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwordForm.newPassword.length < 6) {
      setPasswordError(
        "New password must contain at least 6 characters."
      );
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await axios.put(
        `${API}/auth/change-password`,
        passwordForm,
        { headers }
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully!"
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: ""
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message ||
        "Unable to change password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("nova_token");
    localStorage.removeItem("nova_user");

    setToken("");
    setUser(null);
    setExpenses([]);

    setBudget(null);
    setBudgetAmount("");
    setBudgetError("");
    setBudgetMessage("");
  };

  // Open Add Expense Form
  const openAddForm = () => {
    setEditingId(null);

    setExpenseForm({
      title: "",
      amount: "",
      category: "Food",
      date: today(),
      description: ""
    });

    setFormError("");
    setShowForm(true);
  };

  // Open Edit Expense Form
  const openEditForm = (expense) => {
    setEditingId(expense._id);

    setExpenseForm({
      title: expense.title || "",
      amount: expense.amount ?? "",
      category: expense.category || "Other",
      date: expense.date
        ? new Date(expense.date).toISOString().slice(0, 10)
        : today(),
      description: expense.description || ""
    });

    setFormError("");
    setShowForm(true);
  };

  // Save Expense
  const saveExpense = async (event) => {
    event.preventDefault();

    setFormError("");

    if (
      !expenseForm.title.trim() ||
      Number(expenseForm.amount) <= 0
    ) {
      setFormError(
        "Please enter a title and an amount greater than zero."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...expenseForm,
        title: expenseForm.title.trim(),
        amount: Number(expenseForm.amount)
      };

      if (editingId) {
        await axios.put(
          `${API}/expenses/${editingId}`,
          payload,
          { headers }
        );
      } else {
        await axios.post(
          `${API}/expenses`,
          payload,
          { headers }
        );
      }

      setShowForm(false);
      setEditingId(null);

      await loadExpenses();
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Could not save this expense."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Expense
  const deleteExpense = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this expense?"
      )
    ) {
      return;
    }

    try {
      await axios.delete(
        `${API}/expenses/${id}`,
        { headers }
      );

      setExpenses((current) =>
        current.filter((item) => item._id !== id)
      );
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Could not delete this expense."
      );
    }
  };

  // Search and Category Filter
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesSearch =
        (expense.title || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (expense.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" ||
        expense.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [expenses, search, categoryFilter]);

  // Dashboard Calculations
  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = expenses.filter((item) => {
    const date = new Date(item.date);

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  });

  const monthlyTotal = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  // Budget calculations
  const budgetRemaining = budget
    ? Number(budget.amount) - monthlyTotal
    : 0;

  const budgetPercentage =
    budget && Number(budget.amount) > 0
      ? Math.min(
          (monthlyTotal / Number(budget.amount)) * 100,
          100
        )
      : 0;

  const average = expenses.length
    ? total / expenses.length
    : 0;

  // Category Chart Data
  const categoryData = CATEGORIES.map((category) => ({
    name: category,
    value: expenses
      .filter((item) => item.category === category)
      .reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      )
  })).filter((item) => item.value > 0);

  // Monthly Chart Data
  const monthData = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date(
        currentYear,
        currentMonth - (5 - index),
        1
      );

      const monthTotal = expenses
        .filter((item) => {
          const expenseDate = new Date(item.date);

          return (
            expenseDate.getMonth() === date.getMonth() &&
            expenseDate.getFullYear() === date.getFullYear()
          );
        })
        .reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        );

      return {
        month: date.toLocaleDateString("en-IN", {
          month: "short"
        }),
        amount: monthTotal
      };
    }
  );

  // Login / Register Page
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-5">
        <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl">

          <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-700 to-slate-900 text-white p-12">
            <div>
              <div className="flex items-center gap-3 text-xl font-bold">
                <span className="bg-white/15 p-3 rounded-xl">
                  <FaWallet size={25} />
                </span>

                NovaExpense
              </div>

              <div className="mt-24">
                <p className="text-indigo-200 text-sm font-semibold tracking-widest uppercase">
                  Your money, in control
                </p>

                <h1 className="text-4xl font-bold leading-tight mt-4">
                  Make every rupee count.
                </h1>

                <p className="text-indigo-100 mt-5 leading-7">
                  Track spending, understand your habits,
                  and make smarter financial decisions.
                </p>
              </div>
            </div>

            <div className="text-indigo-200 text-sm flex items-center gap-2">
              <FiShield />
              Your personal finance dashboard
            </div>
          </div>

          <div className="p-7 sm:p-12 flex flex-col justify-center">
            <div className="md:hidden flex items-center gap-2 font-bold text-indigo-600 text-xl mb-9">
              <FaWallet />
              NovaExpense
            </div>

            <p className="text-sm text-indigo-600 font-semibold">
              {authMode === "login"
                ? "WELCOME BACK"
                : "GET STARTED"}
            </p>

            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              {authMode === "login"
                ? "Sign in to your account"
                : "Create your account"}
            </h2>

            <p className="text-slate-500 mt-2 mb-8">
              {authMode === "login"
                ? "Enter your details to continue."
                : "Start managing your expenses today."}
            </p>

            <form
              onSubmit={handleAuth}
              className="space-y-5"
            >
              {authMode === "register" && (
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Full name
                  </label>

                  <div className="relative mt-2">
                    <FiUser className="absolute left-3 top-3.5 text-slate-400" />

                    <input
                      required
                      value={authForm.name}
                      onChange={(e) =>
                        setAuthForm({
                          ...authForm,
                          name: e.target.value
                        })
                      }
                      placeholder="Your name"
                      className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Email address
                </label>

                <div className="relative mt-2">
                  <FiMail className="absolute left-3 top-3.5 text-slate-400" />

                  <input
                    required
                    type="email"
                    value={authForm.email}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        email: e.target.value
                      })
                    }
                    placeholder="you@example.com"
                    className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Password
                </label>

                <div className="relative mt-2">
                  <FiLock className="absolute left-3 top-3.5 text-slate-400" />

                  <input
                    required
                    type="password"
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        password: e.target.value
                      })
                    }
                    placeholder="At least 6 characters"
                    className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:border-indigo-500"
                  />
                </div>
              </div>

              {authError && (
                <p className="text-sm text-rose-600 bg-rose-50 rounded-lg p-3">
                  {authError}
                </p>
              )}

              <button
                disabled={authLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3.5 font-semibold transition"
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "login"
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-7">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                onClick={() => {
                  setAuthMode(
                    authMode === "login"
                      ? "register"
                      : "login"
                  );

                  setAuthError("");
                }}
                className="text-indigo-600 font-semibold ml-2"
              >
                {authMode === "login"
                  ? "Create account"
                  : "Sign in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className={`min-h-screen bg-slate-50 ${darkMode ? "nova-dark" : ""}`}>
      <style>{`
  .nova-dark {
    background: #0f172a !important;
    color: #e2e8f0;
  }

  .nova-dark [class*="bg-white"],
  .nova-dark [class*="bg-slate-50"] {
    background-color: #1e293b !important;
  }

  .nova-dark [class*="bg-indigo-50"] {
    background-color: #312e81 !important;
  }

  .nova-dark [class*="bg-emerald-50"] {
    background-color: #064e3b !important;
  }

  .nova-dark [class*="bg-rose-50"] {
    background-color: #881337 !important;
  }

  .nova-dark [class*="text-slate-900"],
  .nova-dark [class*="text-slate-800"],
  .nova-dark [class*="text-slate-700"] {
    color: #f1f5f9 !important;
  }

  .nova-dark [class*="text-slate-600"],
  .nova-dark [class*="text-slate-500"],
  .nova-dark [class*="text-slate-400"] {
    color: #cbd5e1 !important;
  }

  .nova-dark [class*="border-slate-100"],
  .nova-dark [class*="border-slate-200"] {
    border-color: #334155 !important;
  }

  .nova-dark input,
  .nova-dark select,
  .nova-dark textarea {
    background-color: #0f172a !important;
    color: #f1f5f9 !important;
    border-color: #475569 !important;
  }

  .nova-dark input::placeholder,
  .nova-dark textarea::placeholder {
    color: #94a3b8 !important;
  }

  .nova-dark tbody tr:hover {
    background-color: #334155 !important;
  }
`}</style>

      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-slate-950 text-white flex-col p-6 z-20">
        <div className="flex items-center gap-3 text-xl font-bold">
          <span className="bg-indigo-500 p-2.5 rounded-xl">
            <FaWallet size={22} />
          </span>

          NovaExpense
        </div>

        <p className="text-xs uppercase tracking-widest text-slate-500 mt-12 mb-4">
          Workspace
        </p>

        <div className="flex items-center gap-3 bg-indigo-500/15 text-indigo-300 rounded-xl p-3">
          <FiBarChart2 />
          <span className="font-medium">Dashboard</span>
        </div>

       <div className="mt-auto border-t border-slate-800 pt-5">

  <button
    onClick={openProfile}
    className="w-full flex items-center gap-3 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl p-3 mb-4 transition"
  >
    <FiUser />
    Profile Settings
  </button>

  <div className="flex items-center gap-3 mb-5">
    <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold">
      {(user?.name || user?.email || "U")
        .charAt(0)
        .toUpperCase()}
    </div>

    <div className="min-w-0">
      <p className="text-sm font-semibold truncate">
        {user?.name || "User"}
      </p>

      <p className="text-xs text-slate-400 truncate">
        {user?.email || ""}
      </p>
    </div>
  </div>

  <button
    onClick={logout}
    className="flex items-center gap-3 text-slate-400 hover:text-white text-sm"
  >
    <FiLogOut />
    Sign out
  </button>

</div>
      </aside>

      <main className="lg:ml-64 p-5 sm:p-8 max-w-[1600px]">

        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-slate-500">
              Your financial overview
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-2 text-sm text-slate-500 bg-white border border-slate-200 rounded-xl px-3 py-2">
              <FiCalendar />

              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </span>
<button
  onClick={toggleTheme}
  title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
  className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-3 rounded-xl hover:bg-slate-100 transition"
>
  {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
  <span className="hidden sm:inline">
    {darkMode ? "Light Mode" : "Dark Mode"}
  </span>
</button>
<button
  onClick={openProfile}
  title="Profile Settings"
  className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-3 rounded-xl hover:bg-slate-100 transition"
>
  <FiUser size={18} />
  <span className="hidden sm:inline">Profile</span>
</button>
            <button
              onClick={openAddForm}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-semibold shadow-sm"
            >
              <FiPlus />
              Add expense
            </button>

            <button
              onClick={logout}
              title="Sign out"
              className="lg:hidden p-3 bg-white border rounded-xl text-slate-600"
            >
              <FiLogOut />
            </button>
          </div>
        </header>

        {pageError && (
          <div className="mb-5 p-4 rounded-xl bg-rose-50 text-rose-700 text-sm flex justify-between gap-3">
            {pageError}

            <button onClick={() => setPageError("")}>
              <FiX />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total expenses"
            value={money(total)}
            icon={<FaWallet />}
            color="indigo"
            note={`${expenses.length} transactions`}
          />

          <StatCard
            title="This month"
            value={money(monthlyTotal)}
            icon={<FiTrendingUp />}
            color="emerald"
            note="Current month spending"
          />

          <StatCard
            title="Transactions"
            value={String(expenses.length)}
            icon={<FiCreditCard />}
            color="amber"
            note="All recorded expenses"
          />

          <StatCard
            title="Average expense"
            value={money(average)}
            icon={<FiActivity />}
            color="rose"
            note="Per transaction"
          />
        </section>

        {/* Monthly Budget */}
        <section className="bg-white border border-slate-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                Monthly budget
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Set a spending limit and keep track of your monthly expenses.
              </p>
            </div>

            <span className="bg-indigo-50 text-indigo-600 rounded-xl p-3">
              <FaWallet size={20} />
            </span>
          </div>

          <form
            onSubmit={saveBudget}
            className="flex flex-col sm:flex-row gap-3 sm:items-end mb-5"
          >
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Set your budget for this month (₹)
              </label>

              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={budgetAmount}
                onChange={(e) => {
                  setBudgetAmount(e.target.value);
                  setBudgetMessage("");
                }}
                placeholder="e.g. 10000"
                className="w-full border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={budgetSaving || budgetLoading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold transition"
            >
              {budgetSaving
                ? "Saving..."
                : budget
                  ? "Update budget"
                  : "Set budget"}
            </button>
          </form>

          {budgetError && (
            <p className="text-sm text-rose-600 bg-rose-50 rounded-lg p-3 mb-4">
              {budgetError}
            </p>
          )}

          {budgetMessage && (
            <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3 mb-4">
              {budgetMessage}
            </p>
          )}

          {budgetLoading ? (
            <p className="text-sm text-slate-500">
              Loading your monthly budget...
            </p>
          ) : budget ? (
            <div>
              <div className="grid sm:grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-sm text-slate-500">
                    Monthly budget
                  </p>

                  <p className="text-xl font-bold text-slate-900 mt-2">
                    {money(budget.amount)}
                  </p>
                </div>

                <div className="bg-indigo-50 rounded-xl p-4">
                  <p className="text-sm text-indigo-600">
                    Spent this month
                  </p>

                  <p className="text-xl font-bold text-indigo-700 mt-2">
                    {money(monthlyTotal)}
                  </p>
                </div>

                <div className={`rounded-xl p-4 ${
                  budgetRemaining < 0
                    ? "bg-rose-50"
                    : "bg-emerald-50"
                }`}>
                  <p className={`text-sm ${
                    budgetRemaining < 0
                      ? "text-rose-600"
                      : "text-emerald-600"
                  }`}>
                    {budgetRemaining < 0
                      ? "Amount exceeded"
                      : "Remaining"}
                  </p>

                  <p className={`text-xl font-bold mt-2 ${
                    budgetRemaining < 0
                      ? "text-rose-700"
                      : "text-emerald-700"
                  }`}>
                    {money(Math.abs(budgetRemaining))}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm mb-2">
                <span className="font-medium text-slate-700">
                  Budget used
                </span>

                <span className="text-slate-500">
                  {budgetPercentage.toFixed(1)}%
                </span>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    monthlyTotal > Number(budget.amount)
                      ? "bg-rose-500"
                      : monthlyTotal >= Number(budget.amount) * 0.8
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${budgetPercentage}%`
                  }}
                />
              </div>

              {monthlyTotal > Number(budget.amount) ? (
                <p className="text-sm text-rose-600 font-medium mt-3">
                  You have exceeded your monthly budget by{" "}
                  {money(monthlyTotal - Number(budget.amount))}.
                </p>
              ) : monthlyTotal >= Number(budget.amount) * 0.8 ? (
                <p className="text-sm text-amber-600 font-medium mt-3">
                  You have used at least 80% of your monthly budget.
                </p>
              ) : (
                <p className="text-sm text-slate-500 mt-3">
                  You are within your monthly budget. Keep it up!
                </p>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-500">
              No budget set for this month yet. Enter an amount above to start tracking your spending.
            </div>
          )}
        </section>

        {/* Charts */}
        <section className="grid xl:grid-cols-5 gap-5 mb-6">

          <div className="xl:col-span-3 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Spending overview
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Your expenses over the last 6 months
                </p>
              </div>

              <span className="text-indigo-600 bg-indigo-50 p-2 rounded-lg">
                <FiBarChart2 />
              </span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />

                  <Tooltip
                    formatter={(value) => money(value)}
                  />

                  <Bar
                    dataKey="amount"
                    fill="#6366f1"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Category breakdown
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Where your money goes
            </p>

            {categoryData.length ? (
              <>
                <div className="h-52 mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              COLORS[
                                CATEGORIES.indexOf(entry.name) %
                                COLORS.length
                              ]
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => money(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {categoryData.map((item) => (
                    <span
                      key={item.name}
                      className="flex items-center gap-1.5 text-xs text-slate-500"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          background:
                            COLORS[CATEGORIES.indexOf(item.name)]
                        }}
                      />

                      {item.name}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-slate-400 text-sm">
                <FiBarChart2 size={30} className="mb-2" />
                Add expenses to view chart
              </div>
            )}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">

          <div className="p-5 sm:p-6 flex flex-wrap justify-between items-center gap-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">
                Recent transactions
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Manage your personal expenses
              </p>
            </div>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-52">
                <FiSearch className="absolute left-3 top-3.5 text-slate-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search expenses..."
                  className="w-full border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                <option value="All">All categories</option>

                {CATEGORIES.map((category) => (
                  <option key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Loading your expenses...
            </div>
          ) : filteredExpenses.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">
                      Expense
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Category
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Date
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Amount
                    </th>

                    <th className="px-6 py-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.map((expense) => (
                    <tr
                      key={expense._id}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {expense.title}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          {expense.description || "No description"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-medium">
                          {expense.category}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {expense.date
                          ? new Date(expense.date).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td className="px-6 py-4 font-bold text-slate-900">
                        {money(expense.amount)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(expense)}
                            title="Edit"
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50"
                          >
                            <FiEdit2 />
                          </button>

                          <button
                            onClick={() => deleteExpense(expense._id)}
                            title="Delete"
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="mx-auto w-14 h-14 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-4">
                <FiCreditCard size={25} />
              </div>

              <h3 className="font-semibold text-slate-800">
                No expenses found
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Add your first expense or change your search filters.
              </p>

              <button
                onClick={openAddForm}
                className="mt-4 text-indigo-600 font-semibold text-sm"
              >
                + Add an expense
              </button>
            </div>
          )}
        </section>

        <footer className="text-center text-xs text-slate-400 py-7">
          NovaExpense · Personal finance, made clearer.
        </footer>
      </main>
{/* Add / Edit Expense Modal */}
{showForm && (
  <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

      <div className="flex items-center justify-between p-6 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {editingId ? "Edit Expense" : "Add New Expense"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Enter your expense details below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
        >
          <FiX size={20} />
        </button>
      </div>

      <form onSubmit={saveExpense} className="p-6 space-y-4">

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Expense Title
          </label>
          <input
            type="text"
            required
            value={expenseForm.title}
            onChange={(e) =>
              setExpenseForm({
                ...expenseForm,
                title: e.target.value
              })
            }
            placeholder="e.g. Grocery shopping"
            className="w-full border border-slate-200 rounded-xl p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Amount (₹)
          </label>
          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            value={expenseForm.amount}
            onChange={(e) =>
              setExpenseForm({
                ...expenseForm,
                amount: e.target.value
              })
            }
            placeholder="Enter amount"
            className="w-full border border-slate-200 rounded-xl p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Category
          </label>
          <select
            value={expenseForm.category}
            onChange={(e) =>
              setExpenseForm({
                ...expenseForm,
                category: e.target.value
              })
            }
            className="w-full border border-slate-200 rounded-xl p-3 bg-white"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Date
          </label>
          <input
            type="date"
            required
            value={expenseForm.date}
            onChange={(e) =>
              setExpenseForm({
                ...expenseForm,
                date: e.target.value
              })
            }
            className="w-full border border-slate-200 rounded-xl p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            rows="3"
            value={expenseForm.description}
            onChange={(e) =>
              setExpenseForm({
                ...expenseForm,
                description: e.target.value
              })
            }
            placeholder="Add a short description..."
            className="w-full border border-slate-200 rounded-xl p-3 resize-none"
          />
        </div>

        {formError && (
          <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">
            {formError}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="flex-1 border border-slate-200 text-slate-700 rounded-xl py-3 font-semibold hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl py-3 font-semibold"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Expense"
                : "Save Expense"}
          </button>
        </div>

      </form>
    </div>
  </div>
)}
          {/* Profile Settings Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-[60] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Profile Settings
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Manage your personal account information.
                </p>
              </div>

              <button
                onClick={() => setShowProfile(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <FiX size={20} />
              </button>
            </div>

            {profileLoading ? (
              <div className="p-12 text-center text-slate-500">
                Loading profile...
              </div>
            ) : (
              <div className="p-6 space-y-7">

                {/* User Information */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold">
                    {(profileForm.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-slate-900">
                      {profileForm.name || "User"}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {profileForm.email}
                    </p>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-5">
                    <FiUser className="text-indigo-600" />
                    <h3 className="font-bold text-slate-900">
                      Personal Information
                    </h3>
                  </div>

                  <form onSubmit={updateProfile} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Full Name
                      </label>
                      <input
                        required
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            name: e.target.value
                          })
                        }
                        placeholder="Enter your name"
                        className="w-full border border-slate-200 rounded-xl p-3"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Email Address
                      </label>
                      <input
                        required
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            email: e.target.value
                          })
                        }
                        placeholder="Enter your email"
                        className="w-full border border-slate-200 rounded-xl p-3"
                      />
                    </div>

                    {profileError && (
                      <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">
                        {profileError}
                      </p>
                    )}

                    {profileMessage && (
                      <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl">
                        {profileMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold"
                    >
                      {profileSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                </div>

                {/* Change Password */}
                <div className="border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-5">
                    <FiLock className="text-indigo-600" />
                    <h3 className="font-bold text-slate-900">
                      Change Password
                    </h3>
                  </div>

                  <form onSubmit={updatePassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Current Password
                      </label>
                      <input
                        required
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            currentPassword: e.target.value
                          })
                        }
                        placeholder="Enter current password"
                        className="w-full border border-slate-200 rounded-xl p-3"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        New Password
                      </label>
                      <input
                        required
                        type="password"
                        minLength={6}
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            newPassword: e.target.value
                          })
                        }
                        placeholder="Minimum 6 characters"
                        className="w-full border border-slate-200 rounded-xl p-3"
                      />
                    </div>

                    {passwordError && (
                      <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-xl">
                        {passwordError}
                      </p>
                    )}

                    {passwordMessage && (
                      <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl">
                        {passwordMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold"
                    >
                      {passwordSaving ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </div>

                {/* Account Information */}
                <div className="bg-indigo-50 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <FiShield className="text-indigo-600" />
                    <h3 className="font-bold text-indigo-900">
                      Account Information
                    </h3>
                  </div>

                  <p className="text-sm text-indigo-700">
                    Member Since:{" "}
                    {accountCreatedAt
                      ? new Date(accountCreatedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric"
                        })
                      : "Not available"}
                  </p>
                </div>

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

// Dashboard Summary Card
// Dashboard Summary Card

function StatCard({
  title,
  value,
  icon,
  color,
  note
}) {
  const colorStyles = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600"
  };

  return (
    <div className="nova-stat-card bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`p-3 rounded-xl text-xl ${
          colorStyles[color] || colorStyles.indigo
        }`}>
          {icon}
        </div>
      </div>

      <h3 className="text-2xl font-bold text-slate-900">
        {value}
      </h3>

      {note && (
        <p className="text-xs text-slate-500 mt-2">
          {note}
        </p>
      )}
    </div>
  );
}

export default App;
