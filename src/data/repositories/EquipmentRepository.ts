import type { EquipmentItem, Verified } from "../../domain/types";

/**
 * EquipmentRepository — deliberately NOT implemented this phase.
 *
 * Explicit instruction: "Do NOT implement EquipmentRepository. Do NOT
 * guess inventory endpoint." A prior round's code called
 * `inventory.fetchCurrentEquipment` speculatively — that endpoint has never
 * appeared in any verified evidence source (not the Gateway docs, not
 * majimawrks/warera-api-docs' 23 specs) and calling it would be exactly the
 * "assume an endpoint exists because the name seems logical" mistake the
 * AI Development Rules forbid. That call has been removed.
 */
export interface EquipmentRepository {
  getPlayerEquipment(handle: string): Promise<Verified<EquipmentItem[]>>;
}

export const equipmentRepository: EquipmentRepository = {
  async getPlayerEquipment(handle) {
    return {
      status: "insufficient_data",
      missing: ["equipment_endpoint_unverified"],
      explanation:
        `Equipment lookup for "${handle}" is not implemented: no equipment/inventory ` +
        `endpoint has been found in any verified evidence source. Not guessing one.`,
    };
  },
};
