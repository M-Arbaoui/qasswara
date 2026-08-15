import { z } from "zod";

/**
 * search.searchAnything response schema — built from the real captured
 * example in docs/api-samples/search.searchAnything.spec.json (source:
 * majimawrks/warera-api-docs, commit 2074c36). The example was fully
 * redacted (userIds shown as placeholder tokens) but the field set and
 * types are verified directly from that capture.
 */
export const SearchResultDTOSchema = z.object({
  userIds: z.array(z.string()),
  muIds: z.array(z.string()),
  countryIds: z.array(z.string()),
  regionIds: z.array(z.string()),
  partyIds: z.array(z.string()),
  hasData: z.boolean(),
});

export type SearchResultDTO = z.infer<typeof SearchResultDTOSchema>;
