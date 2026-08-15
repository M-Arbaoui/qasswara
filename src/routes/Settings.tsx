import { useTranslation } from "react-i18next";
import { useAppStore } from "../store/appStore";
import { SectionHeader } from "../components/SectionHeader";

export function Settings() {
  const { t, i18n } = useTranslation();
  const { handle, setHandle } = useAppStore();

  return (
    <div className="flex flex-col gap-24 max-w-md">
      <SectionHeader title={t("nav.settings")} />

      <div>
        <label className="text-muted text-sm block mb-8">{t("settings.language")}</label>
        <select
          value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
          className="bg-surface border border-white/10 rounded px-12 py-8 text-text w-full"
        >
          <option value="en">English</option>
          <option value="ar">العربية</option>
        </select>
      </div>

      <div>
        <label className="text-muted text-sm block mb-8">{t("settings.accountHandle")}</label>
        <div className="flex gap-8">
          <input
            defaultValue={handle ?? ""}
            className="flex-1 bg-surface border border-white/10 rounded px-12 py-8 text-text"
            onBlur={(e) => setHandle(e.target.value.trim() || null)}
          />
          <button
            className="text-danger text-sm px-12"
            onClick={() => setHandle(null)}
          >
            {t("common.clear")}
          </button>
        </div>
      </div>
    </div>
  );
}
