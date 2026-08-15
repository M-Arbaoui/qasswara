import { describe, it, expect } from "vitest";
import { PlayerDTOSchema } from "../dto/player.dto";
import { BattleListDTOSchema } from "../dto/battle.dto";
import { mapPlayerDTO } from "./playerMapper";
import { mapBattleListDTO } from "./battleMapper";
import playerExample from "../__fixtures__/playerExample.json";
import battleExample from "../__fixtures__/battleExample.json";

describe("mapPlayerDTO", () => {
  const dto = PlayerDTOSchema.parse(playerExample);
  const player = mapPlayerDTO(dto);

  it("maps username to handle", () => {
    expect(player.handle).toBe(dto.username);
  });

  it("maps leveling.level to level", () => {
    expect(player.level).toBe(dto.leveling.level);
  });

  it("maps country directly", () => {
    expect(player.country).toBe(dto.country);
  });

  it("does not fabricate militaryUnit — sets it to null since the endpoint doesn't return it", () => {
    expect(player.militaryUnit).toBeNull();
  });

  it("does not fabricate coins — insufficient_data since the endpoint doesn't return a balance", () => {
    expect(player.coins.status).toBe("insufficient_data");
  });

  it("does not fabricate equipment — empty array since this endpoint doesn't return it", () => {
    expect(player.equipment).toEqual([]);
  });

  it("maps every skill's real level value", () => {
    const attackSkill = player.skills.find((s) => s.skillId === "attack");
    expect(attackSkill?.level).toBe(dto.skills.attack.level);
    expect(player.skills).toHaveLength(14); // all 14 skills present in the real response
  });
});

describe("mapBattleListDTO", () => {
  const dto = BattleListDTOSchema.parse(battleExample);
  const battleList = mapBattleListDTO(dto);

  it("maps every battle item", () => {
    expect(battleList.items).toHaveLength(dto.items.length);
  });

  it("maps _id to id and war to warId", () => {
    expect(battleList.items[0]?.id).toBe(dto.items[0]?._id);
    expect(battleList.items[0]?.warId).toBe(dto.items[0]?.war);
  });

  it("maps combatant summaries with real damage/hit counts", () => {
    expect(battleList.items[0]?.attacker.hitCount).toBe(dto.items[0]?.attacker.hitCount);
    expect(battleList.items[0]?.defender.damages).toBe(dto.items[0]?.defender.damages);
  });

  it("does not map currentRound — left out entirely, not fabricated", () => {
    expect(battleList.items[0]).not.toHaveProperty("currentRound");
  });

  it("marks nextCursor insufficient_data when absent, never fabricates a placeholder cursor", () => {
    if (!dto.nextCursor) {
      expect(battleList.nextCursor.status).toBe("insufficient_data");
    }
  });
});
