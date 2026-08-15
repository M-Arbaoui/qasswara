import { apiRequest } from "../apiClient";
import { BattleListDTOSchema } from "../dto/battle.dto";
import { mapBattleListDTO } from "../mapper/battleMapper";
import { InvalidResponseError, type ApiError } from "../apiErrors";
import type { BattleList } from "../../domain/battle";
import type { Verified } from "../../domain/types";

/**
 * BattleRepository — real implementation using battle.getBattles. Returns
 * a BattleList, NOT a War — per this phase's instruction, converting a
 * battle into QASWARA's War domain type is deliberately not done yet.
 */
export interface BattleRepository {
  getActiveBattles(limit?: number): Promise<Verified<BattleList>>;
}

export const battleRepository: BattleRepository = {
  async getActiveBattles(limit = 2) {
    const result = await apiRequest<unknown>("battle.getBattles", { isActive: true, limit });

    if (result.status === "error") {
      return toInsufficientData(result.error);
    }

    const parsed = BattleListDTOSchema.safeParse(result.data);
    if (!parsed.success) {
      const error = new InvalidResponseError(
        "battle.getBattles response failed validation.",
        parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
      );
      return toInsufficientData(error);
    }

    return { status: "ok", value: mapBattleListDTO(parsed.data) };
  },
};

function toInsufficientData(error: ApiError): Verified<BattleList> {
  return {
    status: "insufficient_data",
    missing: ["live_request"],
    explanation: `battle.getBattles failed (${error.kind}): ${error.message}`,
  };
}
