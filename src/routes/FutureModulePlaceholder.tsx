import { useTranslation } from "react-i18next";
import { SectionHeader } from "../components/SectionHeader";
import { EmptyState } from "../components/EmptyState";

/**
 * PRD section 8-10 / Roadmap phases 8-10: nav entries for Players, Military
 * Unit, Country must exist and be visibly marked unavailable, never pretend
 * to work. This one component serves all three future-module routes.
 */
export function FutureModulePlaceholder({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation();
  return (
    <div>
      <SectionHeader title={t(`nav.${titleKey}`)} />
      <EmptyState
        what={t("nav.comingNext")}
        why="This module is planned for a later development phase (see Roadmap)."
      />
    </div>
  );
}
