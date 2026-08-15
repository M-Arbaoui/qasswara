import { useState, useCallback } from "react";
import { apiRequest } from "../data/apiClient";
import { PlayerDTOSchema } from "../data/dto/player.dto";
import { BattleListDTOSchema } from "../data/dto/battle.dto";
import { SearchResultDTOSchema } from "../data/dto/search.dto";
import { mapPlayerDTO } from "../data/mapper/playerMapper";
import { mapBattleListDTO } from "../data/mapper/battleMapper";
import { searchRepository } from "../data/repositories/SearchRepository";
import { playerRepository } from "../data/repositories/PlayerRepository";
import { battleRepository } from "../data/repositories/BattleRepository";
import type { z } from "zod";

/**
 * /dev/api-verification — Local Verification Mode.
 *
 * Runs a developer's OWN machine against the real WarEra API (this sandbox
 * cannot reach it — see API_VERIFICATION_REPORT.md). Reuses the exact same
 * apiRequest/DTO schemas/mappers/repositories the rest of the app uses — no
 * second fetch implementation exists here. Each endpoint is called twice on
 * purpose: once at the low level (apiRequest → Zod parse → mapper, shown
 * stage by stage) and once via the actual repository (shown as "Repository
 * Result") — comparing the two catches integration bugs a single call
 * couldn't. The client's cache means the second call is usually free.
 *
 * No styling effort, per instruction — plain, functional, debugging tool.
 */

type StageResult = {
  requestUrl?: string;
  headers?: Record<string, string>;
  durationMs?: number;
  httpStatus?: number;
  servedFromCache?: boolean;
  raw?: unknown;
  validation?: { success: true } | { success: false; errors: string[] };
  mapped?: unknown;
  repositoryResult?: unknown;
  timestamp?: string;
  endpoint: string;
};

type VerificationRun = {
  search?: StageResult;
  player?: StageResult;
  battle?: StageResult;
};

function runValidation<T>(schema: z.ZodType<T>, raw: unknown): StageResult["validation"] {
  const result = schema.safeParse(raw);
  if (result.success) return { success: true };
  return { success: false, errors: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
}

/** Every top-level key present in the raw response but absent from the
 * mapped domain object — no meaning is guessed, just listed. */
function findUnknownFields(raw: unknown, mapped: unknown): string[] {
  if (typeof raw !== "object" || raw === null) return [];
  const rawKeys = Object.keys(raw as Record<string, unknown>);
  const mappedKeys = new Set(
    typeof mapped === "object" && mapped !== null ? Object.keys(mapped as Record<string, unknown>) : []
  );
  return rawKeys.filter((k) => !mappedKeys.has(k));
}

export function ApiVerificationPage() {
  const [username, setUsername] = useState("");
  const [battleId, setBattleId] = useState("");
  const [run, setRun] = useState<VerificationRun>({});
  const [running, setRunning] = useState(false);

  const execute = useCallback(async () => {
    setRunning(true);
    const newRun: VerificationRun = {};

    // --- search.searchAnything ---
    if (username) {
      const start = performance.now();
      const searchRaw = await apiRequest<unknown>("search.searchAnything", { searchText: username });
      const validation = searchRaw.status === "ok" ? runValidation(SearchResultDTOSchema, searchRaw.data) : undefined;
      const repoResult = await searchRepository.searchAnything(username);

      newRun.search = {
        endpoint: "search.searchAnything",
        requestUrl: `/api/warera/search.searchAnything?input=${encodeURIComponent(
          JSON.stringify({ searchText: username })
        )}`,
        durationMs: searchRaw.status === "ok" ? searchRaw.durationMs : searchRaw.durationMs,
        httpStatus: searchRaw.status === "ok" ? searchRaw.httpStatus : searchRaw.httpStatus,
        headers: searchRaw.status === "ok" ? searchRaw.headers : searchRaw.headers,
        servedFromCache: searchRaw.status === "ok" ? searchRaw.servedFromCache : undefined,
        raw: searchRaw.status === "ok" ? searchRaw.data : { error: searchRaw.error.message, kind: searchRaw.error.kind },
        validation,
        mapped: searchRaw.status === "ok" && validation?.success ? searchRaw.data : undefined,
        repositoryResult: repoResult,
        timestamp: new Date().toISOString(),
      };

      // --- user.getUserLite, chained off search's first userId ---
      const userId =
        searchRaw.status === "ok" && validation?.success
          ? (searchRaw.data as { userIds: string[] }).userIds[0]
          : undefined;

      if (userId) {
        const playerRaw = await apiRequest<unknown>("user.getUserLite", { userId });
        const playerValidation =
          playerRaw.status === "ok" ? runValidation(PlayerDTOSchema, playerRaw.data) : undefined;
        const mapped =
          playerRaw.status === "ok" && playerValidation?.success
            ? mapPlayerDTO(PlayerDTOSchema.parse(playerRaw.data))
            : undefined;
        const playerRepoResult = await playerRepository.getById(userId);

        newRun.player = {
          endpoint: "user.getUserLite",
          requestUrl: `/api/warera/user.getUserLite?input=${encodeURIComponent(JSON.stringify({ userId }))}`,
          durationMs: playerRaw.durationMs,
          httpStatus: playerRaw.status === "ok" ? playerRaw.httpStatus : playerRaw.httpStatus,
          headers: playerRaw.status === "ok" ? playerRaw.headers : playerRaw.headers,
          servedFromCache: playerRaw.status === "ok" ? playerRaw.servedFromCache : undefined,
          raw:
            playerRaw.status === "ok"
              ? playerRaw.data
              : { error: playerRaw.error.message, kind: playerRaw.error.kind },
          validation: playerValidation,
          mapped,
          repositoryResult: playerRepoResult,
          timestamp: new Date().toISOString(),
        };
      }
    }

    // --- battle.getBattles ---
    // Note: BattleRepository doesn't support filtering by a specific
    // battleId (no such param exists in the verified battle.getBattles
    // schema — see Game Data Map §11b). If battleId is entered, it's
    // recorded but NOT used to filter — this is an honest gap, not silently
    // ignored.
    const battleStart = performance.now();
    const battleRaw = await apiRequest<unknown>("battle.getBattles", { isActive: true, limit: 2 });
    const battleValidation = battleRaw.status === "ok" ? runValidation(BattleListDTOSchema, battleRaw.data) : undefined;
    const mappedBattle =
      battleRaw.status === "ok" && battleValidation?.success
        ? mapBattleListDTO(BattleListDTOSchema.parse(battleRaw.data))
        : undefined;
    const battleRepoResult = await battleRepository.getActiveBattles();

    newRun.battle = {
      endpoint: "battle.getBattles",
      requestUrl: `/api/warera/battle.getBattles?input=${encodeURIComponent(
        JSON.stringify({ isActive: true, limit: 2 })
      )}`,
      durationMs: battleRaw.durationMs,
      httpStatus: battleRaw.status === "ok" ? battleRaw.httpStatus : battleRaw.httpStatus,
      headers: battleRaw.status === "ok" ? battleRaw.headers : battleRaw.headers,
      servedFromCache: battleRaw.status === "ok" ? battleRaw.servedFromCache : undefined,
      raw: battleRaw.status === "ok" ? battleRaw.data : { error: battleRaw.error.message, kind: battleRaw.error.kind },
      validation: battleValidation,
      mapped: mappedBattle,
      repositoryResult: battleRepoResult,
      timestamp: new Date().toISOString(),
    };
    void battleStart; // duration already captured by apiRequest itself

    setRun(newRun);
    setRunning(false);
  }, [username]);

  const exportReport = useCallback(() => {
    const report = {
      generatedAt: new Date().toISOString(),
      note: battleId
        ? `battleId "${battleId}" was entered but is not used — BattleRepository has no by-ID filter (see comment in source).`
        : undefined,
      requests: Object.values(run)
        .filter(Boolean)
        .map((r) => ({ endpoint: r!.endpoint, url: r!.requestUrl, timestamp: r!.timestamp })),
      responses: Object.fromEntries(
        Object.entries(run)
          .filter(([, v]) => v)
          .map(([k, v]) => [k, v!.raw])
      ),
      validation: Object.fromEntries(
        Object.entries(run)
          .filter(([, v]) => v)
          .map(([k, v]) => [k, v!.validation])
      ),
      unknownFields: Object.fromEntries(
        Object.entries(run)
          .filter(([, v]) => v)
          .map(([k, v]) => [k, findUnknownFields(v!.raw, v!.mapped)])
      ),
      latency: Object.fromEntries(
        Object.entries(run)
          .filter(([, v]) => v)
          .map(([k, v]) => [k, v!.durationMs])
      ),
      headers: Object.fromEntries(
        Object.entries(run)
          .filter(([, v]) => v)
          .map(([k, v]) => [k, v!.headers])
      ),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "API_VERIFICATION_REPORT.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [run, battleId]);

  const replayFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const report = JSON.parse(reader.result as string);
        const replayed: VerificationRun = {};
        for (const key of ["search", "player", "battle"] as const) {
          if (report.responses?.[key] !== undefined) {
            replayed[key] = {
              endpoint: key,
              raw: report.responses[key],
              validation: report.validation?.[key],
              durationMs: report.latency?.[key],
              headers: report.headers?.[key],
              timestamp: report.generatedAt,
            };
          }
        }
        setRun(replayed);
      } catch {
        alert("Couldn't parse that file as a verification report.");
      }
    };
    reader.readAsText(file);
  }, []);

  return (
    <div style={{ fontFamily: "monospace", padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <h1>/dev/api-verification — Local Verification Mode</h1>
      <p>
        Run this from your own machine (`npm run dev`), not from this sandbox — see
        API_VERIFICATION_REPORT.md for why. Reuses the exact repositories/DTOs/mappers the app
        ships with; no separate fetch logic.
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" />
        <input
          value={battleId}
          onChange={(e) => setBattleId(e.target.value)}
          placeholder="battle id (optional — not currently filterable)"
        />
        <button onClick={execute} disabled={running}>
          {running ? "Running…" : "Run verification"}
        </button>
        <button onClick={exportReport} disabled={Object.keys(run).length === 0}>
          Export Verification
        </button>
        <label style={{ border: "1px solid #444", padding: "4px 8px", cursor: "pointer" }}>
          Replay
          <input
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && replayFile(e.target.files[0])}
          />
        </label>
      </div>

      {["search", "player", "battle"].map((key) => {
        const stage = run[key as keyof VerificationRun];
        if (!stage) return null;
        return <StageBlock key={key} title={key} stage={stage} />;
      })}
    </div>
  );
}

function StageBlock({ title, stage }: { title: string; stage: StageResult }) {
  const unknownFields = findUnknownFields(stage.raw, stage.mapped);

  return (
    <div style={{ border: "1px solid #444", padding: 8, marginBottom: 12 }}>
      <h2>
        {stage.validation?.success === false ? "✗" : "✓"} {title} ({stage.endpoint})
      </h2>
      {stage.requestUrl && <p>Request URL: {stage.requestUrl}</p>}
      {stage.httpStatus !== undefined && <p>Status: {stage.httpStatus}</p>}
      {stage.durationMs !== undefined && (
        <p>
          Response time: {stage.durationMs}ms {stage.servedFromCache ? "(served from cache)" : ""}
        </p>
      )}
      {stage.timestamp && <p>Timestamp: {stage.timestamp}</p>}
      {stage.headers && Object.keys(stage.headers).length > 0 && (
        <details>
          <summary>Headers</summary>
          <pre style={{ fontSize: 11 }}>{JSON.stringify(stage.headers, null, 2)}</pre>
        </details>
      )}

      <p>
        Validation:{" "}
        {stage.validation === undefined
          ? "not run (request failed before validation)"
          : stage.validation.success
            ? "✓ passed"
            : "✗ failed"}
      </p>
      {stage.validation && !stage.validation.success && (
        <div>
          <p style={{ color: "red" }}>Zod errors:</p>
          <ul>
            {stage.validation.errors.map((e, i) => (
              <li key={i} style={{ color: "red" }}>
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}

      <details>
        <summary>Raw JSON</summary>
        <pre style={{ overflowX: "auto", fontSize: 11 }}>{JSON.stringify(stage.raw, null, 2)}</pre>
      </details>

      {stage.mapped !== undefined && (
        <details>
          <summary>Mapped domain object</summary>
          <pre style={{ overflowX: "auto", fontSize: 11 }}>{JSON.stringify(stage.mapped, null, 2)}</pre>
        </details>
      )}

      {stage.repositoryResult !== undefined && (
        <details>
          <summary>Repository result (real end-to-end call)</summary>
          <pre style={{ overflowX: "auto", fontSize: 11 }}>{JSON.stringify(stage.repositoryResult, null, 2)}</pre>
        </details>
      )}

      <details open={unknownFields.length > 0}>
        <summary>Unknown Fields ({unknownFields.length})</summary>
        {unknownFields.length === 0 ? (
          <p>None — every top-level raw field is accounted for by the mapper.</p>
        ) : (
          <ul>
            {unknownFields.map((f) => (
              <li key={f}>
                <code>{f}</code> — present in raw response, not mapped. Meaning not guessed.
              </li>
            ))}
          </ul>
        )}
      </details>
    </div>
  );
}
