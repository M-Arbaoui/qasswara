import { apiRequest } from "../apiClient";
import { PlayerDTOSchema } from "../dto/player.dto";
import { mapPlayerDTO } from "../mapper/playerMapper";
import { searchRepository } from "./SearchRepository";
import { InvalidResponseError, NotFoundError, type ApiError } from "../apiErrors";
import type { Player, Verified } from "../../domain/types";

/**
 * PlayerRepository — real implementation.
 *
 * getByHandle() flow (Phase 1): search.searchAnything(handle) → first
 * userId → user.getUserLite(userId) → validate (Zod) → map → Player.
 * Never falls back to a fake/mocked player outside tests.
 */
export interface PlayerRepository {
  getByHandle(handle: string): Promise<Verified<Player>>;
  getById(userId: string): Promise<Verified<Player>>;
}

export const playerRepository: PlayerRepository = {
  async getByHandle(handle) {
    const searchResult = await searchRepository.searchAnything(handle);

    if (searchResult.status === "insufficient_data") {
      return {
        status: "insufficient_data",
        missing: ["search_failed"],
        explanation: `Couldn't resolve "${handle}" to a userId: ${searchResult.explanation}`,
      };
    }

    const [userId] = searchResult.value.userIds;
    if (!userId) {
      const error = new NotFoundError();
      return toInsufficientData(handle, error);
    }

    return playerRepository.getById(userId);
  },

  async getById(userId) {
    const result = await apiRequest<unknown>("user.getUserLite", { userId });

    if (result.status === "error") {
      return toInsufficientData(userId, result.error);
    }

    const parsed = PlayerDTOSchema.safeParse(result.data);
    if (!parsed.success) {
      const error = new InvalidResponseError(
        "user.getUserLite response failed validation.",
        parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
      );
      return toInsufficientData(userId, error);
    }

    return { status: "ok", value: mapPlayerDTO(parsed.data) };
  },
};

function toInsufficientData(identifier: string, error: ApiError): Verified<Player> {
  return {
    status: "insufficient_data",
    missing: ["live_request"],
    explanation: `Player lookup for "${identifier}" failed (${error.kind}): ${error.message}`,
  };
}
