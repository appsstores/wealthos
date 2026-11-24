import {
  Utensils,
  ShoppingCart,
  Car,
  Fuel,
  ShoppingBag,
  Receipt,
  Film,
  HeartPulse,
  Shield,
  GraduationCap,
  Plane,
  Gift,
  Repeat,
  Briefcase,
  Award,
  Laptop,
  Percent,
  TrendingUp,
  RotateCcw,
  CircleDollarSign,
  ArrowLeftRight,
  type LucideIcon,
} from "lucide-react";

export interface CategoryMeta {
  icon: LucideIcon;
  color: string;
  bg: string;
  chartHex: string;
}

const META: Record<string, CategoryMeta> = {
  food: {
    icon: Utensils,
    color: "text-orange-400",
    bg: "bg-orange-500/15",
    chartHex: "#fb923c",
  },
  groceries: {
    icon: ShoppingCart,
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
    chartHex: "#34d399",
  },
  transport: {
    icon: Car,
    color: "text-sky-400",
    bg: "bg-sky-500/15",
    chartHex: "#38bdf8",
  },
  fuel: {
    icon: Fuel,
    color: "text-amber-400",
    bg: "bg-amber-500/15",
    chartHex: "#fbbf24",
  },
  shopping: {
    icon: ShoppingBag,
    color: "text-pink-400",
    bg: "bg-pink-500/15",
    chartHex: "#f472b6",
  },
  bills: {
    icon: Receipt,
    color: "text-yellow-400",
    bg: "bg-yellow-500/15",
    chartHex: "#facc15",
  },
  utilities: {
    icon: Receipt,
    color: "text-yellow-400",
    bg: "bg-yellow-500/15",
    chartHex: "#facc15",
  },
  entertainment: {
    icon: Film,
    color: "text-purple-400",
    bg: "bg-purple-500/15",
    chartHex: "#c084fc",
  },
  healthcare: {
    icon: HeartPulse,
    color: "text-rose-400",
    bg: "bg-rose-500/15",
    chartHex: "#fb7185",
  },
  health: {
    icon: HeartPulse,
    color: "text-rose-400",
    bg: "bg-rose-500/15",
    chartHex: "#fb7185",
  },
  insurance: {
    icon: Shield,
    color: "text-cyan-400",
    bg: "bg-cyan-500/15",
    chartHex: "#22d3ee",
  },
  education: {
    icon: GraduationCap,
    color: "text-indigo-400",
    bg: "bg-indigo-500/15",
    chartHex: "#818cf8",
  },
  travel: {
    icon: Plane,
    color: "text-teal-400",
    bg: "bg-teal-500/15",
    chartHex: "#2dd4bf",
  },
  gifts: {
    icon: Gift,
    color: "text-fuchsia-400",
    bg: "bg-fuchsia-500/15",
    chartHex: "#e879f9",
  },
  subscriptions: {
    icon: Repeat,
    color: "text-violet-400",
    bg: "bg-violet-500/15",
    chartHex: "#a78bfa",
  },
  salary: {
    icon: Briefcase,
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
    chartHex: "#10b981",
  },
  bonus: {
    icon: Award,
    color: "text-amber-400",
    bg: "bg-amber-500/15",
    chartHex: "#f59e0b",
  },
  freelance: {
    icon: Laptop,
    color: "text-cyan-400",
    bg: "bg-cyan-500/15",
    chartHex: "#06b6d4",
  },
  interest: {
    icon: Percent,
    color: "text-green-400",
    bg: "bg-green-500/15",
    chartHex: "#22c55e",
  },
  dividend: {
    icon: TrendingUp,
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
    chartHex: "#34d399",
  },
  refund: {
    icon: RotateCcw,
    color: "text-sky-400",
    bg: "bg-sky-500/15",
    chartHex: "#38bdf8",
  },
  investment: {
    icon: TrendingUp,
    color: "text-purple-400",
    bg: "bg-purple-500/15",
    chartHex: "#a855f7",
  },
  transfer: {
    icon: ArrowLeftRight,
    color: "text-sky-400",
    bg: "bg-sky-500/15",
    chartHex: "#0ea5e9",
  },
};

const FALLBACK: CategoryMeta = {
  icon: CircleDollarSign,
  color: "text-neutral-300",
  bg: "bg-neutral-800",
  chartHex: "#94a3b8",
};

export function getCategoryMeta(category: string): CategoryMeta {
  return META[category.trim().toLowerCase()] ?? FALLBACK;
}
