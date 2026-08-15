import { apiRequest } from "../apiClient";
import { SearchResultDTOSchema, type SearchResultDTO } from "../dto/search.dto";
import { InvalidResponseError, type ApiError } from "../apiErrors";
import type { Verified } from "../../domain/types";

/**
 * SearchRepository — wraps search.searchAnything. Real evidence (see
 * QASWARA_API_Verification_Round2.md); currently the only known way to
 * resolve a username to a userId for user.getUserLite.
 */
export interface SearchRepository {
  searchAnything(searchText: string): Promise<Verified<SearchResultDTO>>;
}

export const searchRepository: SearchRepository = {
  async searchAnything(searchText) {
    const result = await apiRequest<unknown>("search.searchAnything", { searchText });

    if (result.status === "error") {
      return toInsufficientData(result.error);
    }

    const parsed = SearchResultDTOSchema.safeParse(result.data);
    if (!parsed.success) {
      const error = new InvalidResponseError(
        "search.searchAnything response failed validation.",
        parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
      );
      return toInsufficientData(error);
    }

    return { status: "ok", value: parsed.data };
  },
};

function toInsufficientData(error: ApiError): Verified<never> {
  return {
    status: "insufficient_data",
    missing: ["live_request"],
    explanation: `search.searchAnything failed (${error.kind}): ${error.message}`,
  };
}
