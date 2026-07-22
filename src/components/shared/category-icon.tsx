import {
  BrainCircuit,
  Globe,
  Cloud,
  Smartphone,
  ShieldCheck,
  Database,
  GitBranch,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  BrainCircuit,
  Globe,
  Cloud,
  Smartphone,
  ShieldCheck,
  Database,
  GitBranch,
  TrendingUp,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Globe;
  return <Icon className={className} />;
}
