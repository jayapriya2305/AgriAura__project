import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Calendar,
  FlaskConical,
  Home,
  LayoutGrid,
  Leaf,
  Palette,
  ScanSearch,
  Sprout,
  User,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  section: 'main' | 'tools' | 'account' | 'system';
  description?: string;
}

/**
 * Primary navigation items mapped strictly to existing AgriAura Android screens.
 * Single user role (registered gardener) — no invented roles or modules.
 */
export const primaryNavItems: NavItem[] = [
  { label: 'Home', to: '/dashboard', icon: Home, section: 'main' },
  { label: 'My Garden', to: '/my-garden', icon: Sprout, section: 'main' },
  { label: 'Garden Planner', to: '/garden/planner', icon: LayoutGrid, section: 'main' },
  { label: 'Recommended Crops', to: '/crops', icon: Leaf, section: 'main' },

  { label: 'Soil Analysis', to: '/soil-analysis', icon: FlaskConical, section: 'tools' },
  { label: 'Disease Detection', to: '/disease-detection', icon: ScanSearch, section: 'tools' },
  { label: 'Calendar', to: '/calendar', icon: Calendar, section: 'tools' },
  { label: 'Tips & Hub', to: '/tips', icon: BookOpen, section: 'tools' },

  { label: 'Profile', to: '/profile', icon: User, section: 'account' },

  { label: 'Design System', to: '/design-system', icon: Palette, section: 'system' },
];

export const navSectionLabels: Record<NavItem['section'], string> = {
  main: 'Garden',
  tools: 'Tools & Guides',
  account: 'Account',
  system: 'UI Foundation',
};

export const routeTitles: Array<{ pattern: string; title: string }> = [
  { pattern: '/dashboard', title: 'Home' },
  { pattern: '/my-garden', title: 'My Garden' },
  { pattern: '/garden/planner/space', title: 'Choose Garden Space' },
  { pattern: '/garden/planner/dimensions', title: 'Plan Your Space' },
  { pattern: '/garden/planner/containers', title: 'Select Containers' },
  { pattern: '/garden/planner/categories', title: 'What to Grow' },
  { pattern: '/garden/planner/recommendations', title: 'Plant Recommendations' },
  { pattern: '/garden/planner', title: 'Terrace Gardening' },
  { pattern: '/garden/add-plant', title: 'Add Plant' },
  { pattern: '/soil-analysis/results', title: 'Soil Crop Recommendations' },
  { pattern: '/soil-analysis', title: 'Soil Analysis' },
  { pattern: '/crops/', title: 'Crop Details' },
  { pattern: '/crops', title: 'Recommended Crops' },
  { pattern: '/disease-detection', title: 'Disease Detection' },
  { pattern: '/calendar', title: 'Calendar' },
  { pattern: '/tips/', title: 'Gardening Guide' },
  { pattern: '/tips', title: 'Tips & Learning Hub' },
  { pattern: '/profile', title: 'Profile Details' },
  { pattern: '/settings/delete-account', title: 'Delete Account' },
  { pattern: '/design-system', title: 'Design System' },
];

export function resolveRouteTitle(pathname: string): string {
  const match = routeTitles.find((entry) => pathname.startsWith(entry.pattern));
  return match ? match.title : 'AgriAura';
}
