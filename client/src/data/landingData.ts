import {
  Code2,
  Palette,
  Megaphone,
  PenTool,
  Video,
  BarChart3,
  Bot,
  Briefcase,
} from 'lucide-react';
import type { Category, Metric, NavLink } from '../types';

export const NAV_LINKS: NavLink[] = [
  { label: 'Find Talent', href: '#categories' },
  { label: 'Categories', href: '#categories' },
  { label: 'How It Works', href: '#hero' },
  { label: 'Enterprise', href: '#footer' },
];

export const POPULAR_SEARCHES: string[] = [
  'React Developer',
  'UI/UX Designer',
  'AI Engineer',
  'Brand Identity',
  'Technical Writer',
];

export const HERO_METRICS: Metric[] = [
  { value: '48K+', label: 'Vetted Freelancers' },
  { value: '120K+', label: 'Projects Delivered' },
  { value: '4.9/5', label: 'Average Client Rating' },
];

export const FEATURED_CATEGORIES: Category[] = [
  {
    id: 'development',
    title: 'Development & Engineering',
    description: 'Full-stack web apps, mobile development, APIs, and cloud infrastructure.',
    talentCount: '14,200+ experts',
    icon: Code2,
    accentClass: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
  },
  {
    id: 'design',
    title: 'Design & Creative',
    description: 'Product design, design systems, branding, and interactive prototypes.',
    talentCount: '9,800+ experts',
    icon: Palette,
    accentClass: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white',
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    description: 'LLM integration, custom models, automation workflows, and data pipelines.',
    talentCount: '4,600+ experts',
    icon: Bot,
    accentClass: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white',
  },
  {
    id: 'marketing',
    title: 'Growth & Marketing',
    description: 'SEO strategy, paid acquisition, lifecycle campaigns, and conversion optimization.',
    talentCount: '6,300+ experts',
    icon: Megaphone,
    accentClass: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
  },
  {
    id: 'writing',
    title: 'Writing & Content',
    description: 'Technical documentation, UX copywriting, thought leadership, and editing.',
    talentCount: '5,400+ experts',
    icon: PenTool,
    accentClass: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
  },
  {
    id: 'video',
    title: 'Video & Animation',
    description: 'Product demos, motion graphics, post-production, and 3D visualization.',
    talentCount: '3,900+ experts',
    icon: Video,
    accentClass: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
  },
  {
    id: 'data',
    title: 'Data & Analytics',
    description: 'BI dashboards, SQL engineering, forecasting, and experimentation design.',
    talentCount: '3,200+ experts',
    icon: BarChart3,
    accentClass: 'bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white',
  },
  {
    id: 'consulting',
    title: 'Product & Consulting',
    description: 'Fractional product leads, agile coaching, operations, and strategy.',
    talentCount: '2,700+ experts',
    icon: Briefcase,
    accentClass: 'bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white',
  },
];
