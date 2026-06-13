/**
 * @file icon-resolver.tsx
 * @description Maps icon name strings to Lucide React icon components.
 * Used by markdown directive components to render icons from YAML-like content.
 */

import {
AlertTriangle,   ArrowRight, Award,   BookOpen, CaseSensitive, CheckCircle,
Code, Compass,
Cpu, Database,
Eye,
FileText, FolderOpen, GitBranch, Globe, HardDrive, Info, Key, Layers, Lightbulb,   Lock, type LucideIcon, Monitor, Play, RefreshCw,
  Rocket, Search, Server, Settings, Shield, Star, Target, Terminal, Users,
  Wifi,   Zap, } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  rocket: Rocket,
  shield: Shield,
  globe: Globe,
  cpu: Cpu,
  terminal: Terminal,
  file: FileText,
  'file-text': FileText,
  eye: Eye,
  zap: Zap,
  star: Star,
  lightbulb: Lightbulb,
  warning: AlertTriangle,
  info: Info,
  check: CheckCircle,
  lock: Lock,
  key: Key,
  'hard-drive': HardDrive,
  server: Server,
  code: Code,
  settings: Settings,
  users: Users,
  book: BookOpen,
  target: Target,
  award: Award,
  layers: Layers,
  git: GitBranch,
  database: Database,
  wifi: Wifi,
  monitor: Monitor,
  folder: FolderOpen,
  search: Search,
  play: Play,
  refresh: RefreshCw,
  arrow: ArrowRight,
  'case-sensitive': CaseSensitive,
  compass: Compass,
};

interface ResolvedIconProps {
  name: string;
  className?: string;
}

export function ResolvedIcon({ name, className = 'w-5 h-5' }: ResolvedIconProps) {
  const IconComponent = ICON_MAP[name.toLowerCase()];

  if (!IconComponent) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold ${className}`}
        style={{ width: '1.25rem', height: '1.25rem' }}
      >
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }

  return <IconComponent className={className} />;
}

export { ICON_MAP };
