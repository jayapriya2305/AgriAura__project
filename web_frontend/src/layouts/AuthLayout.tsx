import { Link, Outlet } from 'react-router-dom';
import { Leaf, ScanSearch, Sprout } from 'lucide-react';

const highlights = [
  { icon: Sprout, label: 'Terrace & container garden planning' },
  { icon: Leaf, label: 'Soil analysis & crop guidance' },
  { icon: ScanSearch, label: 'Plant disease detection support' },
];

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-aura-mint-100 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left branding panel on desktop */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-aura-forest text-white p-10 xl:p-14">
        <Link to="/login" className="inline-flex items-center gap-3 w-fit">
          <img
            src="/assets/agriaura_logo.png"
            alt="AgriAura logo"
            className="h-11 w-11 rounded-xl bg-white p-1 object-contain"
          />
          <div>
            <span className="block text-xl font-bold tracking-tight">AgriAura</span>
            <span className="block text-xs text-aura-mint-300">Smart Gardening &amp; Crop Care</span>
          </div>
        </Link>

        <div className="max-w-sm space-y-6">
          <h1 className="text-3xl font-bold leading-tight">
            Grow healthier plants in every space.
          </h1>
          <p className="text-sm text-aura-mint-200 leading-relaxed">
            Use the same AgriAura account across Android and web to plan your garden space,
            explore crop guidance, and monitor plant health.
          </p>
          <ul className="space-y-3 pt-2">
            {highlights.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-white/95">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4 text-aura-mint-300" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/70">
          Connected to the existing AgriAura PHP &amp; MySQL platform.
        </p>
      </aside>

      {/* Main auth surface */}
      <main className="flex flex-1 lg:col-span-7 flex-col items-center justify-center px-5 py-10 sm:px-8">
        {/* Compact brand header for mobile / tablet */}
        <Link to="/login" className="mb-8 inline-flex items-center gap-2.5 lg:hidden">
          <img
            src="/assets/agriaura_logo.png"
            alt="AgriAura logo"
            className="h-10 w-10 rounded-xl bg-white p-1 border border-aura-border object-contain"
          />
          <span className="text-xl font-bold text-aura-heading">AgriAura</span>
        </Link>

        <div className="w-full max-w-lg rounded-2xl border border-aura-border bg-white p-6 sm:p-8 shadow-[var(--shadow-card)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
