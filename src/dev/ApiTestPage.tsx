import { useState, useCallback, useEffect } from "react";
import { searchRepository } from "../data/repositories/SearchRepository";
import { playerRepository } from "../data/repositories/PlayerRepository";
import { battleRepository } from "../data/repositories/BattleRepository";
import { buildRequestUrl } from "../data/apiClient";

/**
 * /dev/api — internal, development-only debugging tool. Pure function over
 * form, per instruction ("no styling effort"). Not linked from any
 * player-facing navigation.
 */
type CheckState = {
  status: "idle" | "loading" | "success" | "error";
  raw?: unknown;
  errorMessage?: string;
  requestUrl?: string;
  durationMs?: number;
  lastUpdated?: Date;
};

const idle: CheckState = { status: "idle" };

export function ApiTestPage() {
  const [userId, setUserId] = useState("");
  const [handle, setHandle] = useState("");
  const [search, setSearch] = useState<CheckState>(idle);
  const [player, setPlayer] = useState<CheckState>(idle);
  const [battle, setBattle] = useState<CheckState>(idle);

  const runSearch = useCallback(async () => {
    if (!handle) return;
    setSearch({ status: "loading" });
    const start = performance.now();
    const result = await searchRepository.searchAnything(handle);
    const durationMs = Math.round(performance.now() - start);
    setSearch({
      status: result.status === "ok" ? "success" : "error",
      raw: result.status === "ok" ? result.value : undefined,
      errorMessage: result.status === "insufficient_data" ? result.explanation : undefined,
      requestUrl: buildRequestUrl("search.searchAnything", { searchText: handle }),
      durationMs,
      lastUpdated: new Date(),
    });
  }, [handle]);

  const runPlayer = useCallback(async () => {
    if (!userId) return;
    setPlayer({ status: "loading" });
    const start = performance.now();
    const result = await playerRepository.getById(userId);
    const durationMs = Math.round(performance.now() - start);
    setPlayer({
      status: result.status === "ok" ? "success" : "error",
      raw: result.status === "ok" ? result.value : undefined,
      errorMessage: result.status === "insufficient_data" ? result.explanation : undefined,
      requestUrl: buildRequestUrl("user.getUserLite", { userId }),
      durationMs,
      lastUpdated: new Date(),
    });
  }, [userId]);

  const runBattle = useCallback(async (forceRefresh = false) => {
    setBattle({ status: "loading" });
    const start = performance.now();
    const result = await battleRepository.getActiveBattles();
    const durationMs = Math.round(performance.now() - start);
    setBattle({
      status: result.status === "ok" ? "success" : "error",
      raw: result.status === "ok" ? result.value : undefined,
      errorMessage: result.status === "insufficient_data" ? result.explanation : undefined,
      requestUrl: buildRequestUrl("battle.getBattles", { isActive: true, limit: 2 }),
      durationMs,
      lastUpdated: new Date(),
    });
  }, []);

  useEffect(() => {
    runBattle(); // no userId needed, safe to run on mount
  }, [runBattle]);

  return (
    <div style={{ fontFamily: "monospace", padding: 16, maxWidth: 700, margin: "0 auto" }}>
      <h1>/dev/api — endpoint verification</h1>
      <p>Internal only. Not reachable from any player-facing navigation.</p>

      <hr />
      <h2>✓/✗ search.searchAnything</h2>
      <input
        value={handle}
        onChange={(e) => setHandle(e.target.value)}
        placeholder="username to search"
      />
      <button onClick={runSearch}>Run</button>
      <CheckDisplay state={search} />

      <hr />
      <h2>✓/✗ user.getUserLite</h2>
      <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="userId" />
      <button onClick={runPlayer}>Run</button>
      <CheckDisplay state={player} />

      <hr />
      <h2>✓/✗ battle.getBattles</h2>
      <button onClick={() => runBattle(true)}>Refresh</button>
      <CheckDisplay state={battle} />
    </div>
  );
}

function CheckDisplay({ state }: { state: CheckState }) {
  const icon =
    state.status === "success" ? "✓" : state.status === "error" ? "✗" : state.status === "loading" ? "…" : "—";

  return (
    <div style={{ border: "1px solid #444", padding: 8, marginTop: 8 }}>
      <p>
        Status: {icon} {state.status}
      </p>
      {state.requestUrl && <p>Request URL: {state.requestUrl}</p>}
      {state.durationMs !== undefined && <p>Latency: {state.durationMs}ms</p>}
      {state.lastUpdated && <p>Last request: {state.lastUpdated.toLocaleTimeString()}</p>}
      {state.errorMessage && <p style={{ color: "red" }}>Error: {state.errorMessage}</p>}
      {state.raw !== undefined && (
        <details>
          <summary>Raw JSON</summary>
          <pre style={{ overflowX: "auto", fontSize: 11 }}>{JSON.stringify(state.raw, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}
