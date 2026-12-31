import {
  Code2,
  Palette,
  Megaphone,
  PenTool,
  Video,
  BarChart3,
  Bot,
  Briefcase,
  ShieldCheck,
  Zap,
  Globe,
  HeadphonesIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  jobCount: string;
  icon: LucideIcon;
}

export interface SampleJob {
  id: string;
  title: string;
  company: string;
  category: string;
  budget: string;
  type: 'Fixed' | 'Hourly';
  postedAgo: string;
  skills: string[];
}

export interface SampleFreelancer {
  id: string;
  name: string;
  role: string;
  location: string;
  hourlyRate: string;
  rating: string;
  completedJobs: number;
  skills: string[];
}

export interface StepItem {
  step: string;
  title: string;
  description: string;
}

export interface BenefitItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface SampleTestimonial {
  id: string;
  quote: string;
  label: string;
  role: string;
}

export const LANDING_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#hero' },
  { label: 'Find Work', href: '#featured-jobs' },
  { label: 'Find Talent', href: '#featured-freelancers' },
];

export const POPULAR_SEARCHES: string[] = [
  'React Developer',
  'UI/UX Designer',
  'Node.js API',
  'AI Engineer',
  'Technical Writer',
];

export const POPULAR_CATEGORIES: CategoryItem[] = [
  {
    id: 'development',
    title: 'Development & IT',
    description: 'Full-stack web apps, mobile apps, APIs, and cloud systems.',
    jobCount: '1,240 jobs',
    icon: Code2,
  },
  {
    id: 'design',
    title: 'Design & Creative',
    description: 'Product UI/UX, design systems, branding, and prototypes.',
    jobCount: '860 jobs',
    icon: Palette,
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    description: 'LLM integration, automation workflows, and data pipelines.',
    jobCount: '410 jobs',
    icon: Bot,
  },
  {
    id: 'marketing',
    title: 'Growth & Marketing',
    description: 'SEO strategy, paid acquisition, and lifecycle campaigns.',
    jobCount: '520 jobs',
    icon: Megaphone,
  },
  {
    id: 'writing',
    title: 'Writing & Content',
    description: 'Technical docs, UX copywriting, blogs, and editing.',
    jobCount: '480 jobs',
    icon: PenTool,
  },
  {
    id: 'video',
    title: 'Video & Animation',
    description: 'Product demos, motion graphics, and post-production.',
    jobCount: '295 jobs',
    icon: Video,
  },
  {
    id: 'data',
    title: 'Data & Analytics',
    description: 'BI dashboards, SQL engineering, and forecasting.',
    jobCount: '330 jobs',
    icon: BarChart3,
  },
  {
    id: 'consulting',
    title: 'Product & Strategy',
    description: 'Fractional product leads, agile coaching, and operations.',
    jobCount: '215 jobs',
    icon: Briefcase,
  },
];

export const CLIENT_STEPS: StepItem[] = [
  {
    step: '01',
    title: 'Post your project',
    description: 'Outline your goals, budget, and timeline in minutes so the right specialists find you.',
  },
  {
    step: '02',
    title: 'Review vetted proposals',
    description: 'Compare portfolios, rates, and ratings to shortlist top-matched independent talent.',
  },
  {
    step: '03',
    title: 'Collaborate & pay safely',
    description: 'Track milestones cleanly and release payments only when deliverables are approved.',
  },
];

export const FREELANCER_STEPS: StepItem[] = [
  {
    step: '01',
    title: 'Build your profile',
    description: 'Showcase your skills, experience, and best work to stand out to quality clients.',
  },
  {
    step: '02',
    title: 'Submit tailored proposals',
    description: 'Discover open jobs matching your expertise and pitch directly to hiring teams.',
  },
  {
    step: '03',
    title: 'Deliver & get paid',
    description: 'Ship great work through structured milestones and receive reliable, on-time payouts.',
  },
];

/**
 * SAMPLE DATA — clearly separated for public landing page preview.
 */
export const SAMPLE_FEATURED_JOBS: SampleJob[] = [
  {
    id: 's-job-1',
    title: 'Senior React & TypeScript Frontend Engineer',
    company: 'Northstar Labs (Sample)',
    category: 'Development & IT',
    budget: '$6,000–$9,500',
    type: 'Fixed',
    postedAgo: '2 hours ago',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 's-job-2',
    title: 'SaaS Design System & Figma Component Library',
    company: 'CloudPeak (Sample)',
    category: 'Design & Creative',
    budget: '$3,500–$5,000',
    type: 'Fixed',
    postedAgo: '5 hours ago',
    skills: ['Figma', 'Design Systems', 'UI/UX'],
  },
  {
    id: 's-job-3',
    title: 'Node.js & MongoDB REST API Architect',
    company: 'Horizon Retail (Sample)',
    category: 'Development & IT',
    budget: '$75–$110/hr',
    type: 'Hourly',
    postedAgo: '1 day ago',
    skills: ['Node.js', 'Express', 'MongoDB'],
  },
  {
    id: 's-job-4',
    title: 'Applied AI Engineer for RAG Search Pipeline',
    company: 'DataFlow Studio (Sample)',
    category: 'AI & Machine Learning',
    budget: '$85–$130/hr',
    type: 'Hourly',
    postedAgo: '1 day ago',
    skills: ['Python', 'LLMs', 'Vector DB'],
  },
  {
    id: 's-job-5',
    title: 'Technical Writer for Developer API Docs',
    company: 'Finly App (Sample)',
    category: 'Writing & Content',
    budget: '$2,200–$3,400',
    type: 'Fixed',
    postedAgo: '2 days ago',
    skills: ['OpenAPI', 'Markdown', 'Docs'],
  },
  {
    id: 's-job-6',
    title: 'SEO Audit & Quarterly Growth Roadmap',
    company: 'Verve Commerce (Sample)',
    category: 'Growth & Marketing',
    budget: '$1,800–$2,800',
    type: 'Fixed',
    postedAgo: '3 days ago',
    skills: ['SEO', 'Analytics', 'Content'],
  },
];

export const SAMPLE_FREELANCERS: SampleFreelancer[] = [
  {
    id: 's-fr-1',
    name: 'Maya L. (Sample)',
    role: 'Principal Product Designer',
    location: 'Singapore',
    hourlyRate: '$95/hr',
    rating: '4.9',
    completedJobs: 34,
    skills: ['Figma', 'Design Systems', 'Prototyping'],
  },
  {
    id: 's-fr-2',
    name: 'Devon C. (Sample)',
    role: 'Full-Stack TypeScript Engineer',
    location: 'Austin, USA',
    hourlyRate: '$110/hr',
    rating: '5.0',
    completedJobs: 28,
    skills: ['React', 'Node.js', 'MongoDB'],
  },
  {
    id: 's-fr-3',
    name: 'Ethan B. (Sample)',
    role: 'AI & Automation Specialist',
    location: 'Toronto, Canada',
    hourlyRate: '$125/hr',
    rating: '4.9',
    completedJobs: 21,
    skills: ['Python', 'LLMs', 'RAG'],
  },
  {
    id: 's-fr-4',
    name: 'Hannah K. (Sample)',
    role: 'Technical Content Strategist',
    location: 'Seoul, South Korea',
    hourlyRate: '$75/hr',
    rating: '4.8',
    completedJobs: 25,
    skills: ['API Docs', 'UX Writing', 'SEO'],
  },
];

export const WHY_CHOOSE_ITEMS: BenefitItem[] = [
  {
    title: 'Verified Global Talent',
    description: 'Connect with skilled independent professionals reviewed across technical and creative disciplines.',
    icon: ShieldCheck,
  },
  {
    title: 'Fast Project Matching',
    description: 'Go from brief to shortlisted proposals quickly with structured job scoping and smart discovery.',
    icon: Zap,
  },
  {
    title: 'Built for Remote Teams',
    description: 'Collaborate across time zones with clear milestones, transparent pricing, and organized workflows.',
    icon: Globe,
  },
  {
    title: 'Dedicated Support',
    description: 'Rely on responsive marketplace support and fair dispute resolution whenever you need a hand.',
    icon: HeadphonesIcon,
  },
];

/**
 * Placeholder illustrative quotes (not real customer testimonials).
 */
export const PLACEHOLDER_TESTIMONIALS: SampleTestimonial[] = [
  {
    id: 't-1',
    quote:
      'Placeholder testimonial preview: Share verified client feedback here once live marketplace reviews are published.',
    label: 'Client Story Placeholder',
    role: 'Product & Engineering Teams',
  },
  {
    id: 't-2',
    quote:
      'Placeholder testimonial preview: Highlight how independent specialists win repeat contracts and deliver milestones smoothly.',
    label: 'Freelancer Story Placeholder',
    role: 'Independent Professionals',
  },
  {
    id: 't-3',
    quote:
      'Placeholder testimonial preview: Showcase enterprise hiring outcomes, turnaround speed, and platform reliability.',
    label: 'Enterprise Story Placeholder',
    role: 'Growing Organizations',
  },
];
