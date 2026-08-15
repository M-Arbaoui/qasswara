import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Primary nav — the only items always visible, per the redesign brief
// ("Simplify. Only show: Home, War, Build, Economy").
const PRIMARY_NAV_ITEMS = [
  { to: "/", key: "home" },
  { to: "/war", key: "war" },
  { to: "/build", key: "build" },
  { to: "/economy", key: "economy" },
] as const;

// Everything else groups under "More" — future modules stay visibly marked
// as unavailable rather than pretending to work, but no longer compete with
// the primary nav for attention.
const MORE_NAV_ITEMS = [
  { to: "/players", key: "players", enabled: false },
  { to: "/military-unit", key: "militaryUnit", enabled: false },
  { to: "/country", key: "country", enabled: false },
  { to: "/settings", key: "settings", enabled: true },
] as const;

export function AppShell() {
  const { t, i18n } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col md:flex-row mx-auto max-w-content">
      {/* Desktop/tablet sidebar — hidden below md */}
      <aside className="hidden md:flex w-[240px] shrink-0 border-e border-white/10 p-24 flex-col gap-32">
        <div className="text-primary font-bold text-lg tracking-wide">QASWARA</div>

        <nav className="flex flex-col gap-4">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              className={({ isActive }) =>
                `px-12 py-8 rounded text-sm transition-colors ${
                  isActive ? "bg-surface-elevated text-text" : "text-muted hover:text-text"
                }`
              }
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>

        <details className="text-sm">
          <summary className="cursor-pointer text-muted select-none px-12">More</summary>
          <div className="flex flex-col gap-4 mt-8">
            {MORE_NAV_ITEMS.map((item) =>
              item.enabled ? (
                <NavLink
                  key={item.key}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-12 py-8 rounded text-sm transition-colors ${
                      isActive ? "bg-surface-elevated text-text" : "text-muted hover:text-text"
                    }`
                  }
                >
                  {t(`nav.${item.key}`)}
                </NavLink>
              ) : (
                <div
                  key={item.key}
                  className="px-12 py-8 rounded text-sm text-muted/50 flex items-center justify-between cursor-not-allowed"
                  aria-disabled="true"
                >
                  <span>{t(`nav.${item.key}`)}</span>
                  <span className="text-[10px] uppercase tracking-wide">{t("nav.comingNext")}</span>
                </div>
              )
            )}
          </div>
        </details>

        <div className="mt-auto">
          <LanguageToggle />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden flex items-center justify-between p-16 border-b border-white/10">
        <div className="text-primary font-bold tracking-wide">QASWARA</div>
        <LanguageToggle />
      </header>

      <main className="flex-1 p-16 md:p-32 pb-80 md:pb-32">
        <Outlet />
      </main>

      {/* Mobile bottom nav — the same four primary items, large touch targets */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-white/10 flex justify-around py-8">
        {PRIMARY_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.key}
            to={item.to}
            className={({ isActive }) =>
              `flex-1 text-center text-xs py-8 min-h-[44px] flex items-center justify-center transition-colors ${
                isActive ? "text-primary" : "text-muted"
              }`
            }
          >
            {t(`nav.${item.key}`)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function LanguageToggle() {
  const { i18n } = useTranslation();
  return (
    <div className="flex gap-8 text-sm">
      <button
        className={`transition-colors ${i18n.language === "ar" ? "text-primary" : "text-muted"}`}
        onClick={() => i18n.changeLanguage("ar")}
      >
        العربية
      </button>
      <span className="text-muted">|</span>
      <button
        className={`transition-colors ${i18n.language === "en" ? "text-primary" : "text-muted"}`}
        onClick={() => i18n.changeLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
