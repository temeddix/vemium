import { describe, expect, it } from "vite-plus/test";

import {
  ERROR_BODY_SCHEMA,
  PROVIDER_MODELS_RESPONSE_SCHEMA,
  ROOM_ENVELOPE_SCHEMA,
  ROOM_EVENT_ENVELOPE_SCHEMA,
  ROOM_STATE_RESPONSE_SCHEMA,
  ROOMS_LIST_RESPONSE_SCHEMA,
  SETTINGS_ENVELOPE_SCHEMA,
  WORKSPACE_FILES_RESPONSE_SCHEMA,
  WS_EVENT_SCHEMA,
} from "#types";

const ROOM = {
  code: "abc",
  topic: "Topic",
  goal: "Goal",
  instruction: null,
  roomState: "ACTIVE",
  debateState: "RUNNING",
  chatIntervalSeconds: 30,
  steeringIntervalSeconds: 300,
  reportScheduleCron: "0 9 * * *",
  reportScheduleLabel: "Daily",
  pythonTimeoutSeconds: 60,
  resumeScheduleCron: "",
  resumeScheduleLabel: "",
  createdAt: "2026-12-23T00:00:00Z",
  updatedAt: "2026-12-23T00:00:00Z",
};

const EVENT = {
  id: 1,
  roomCode: "abc",
  sequence: 1,
  kind: "AGENT_CHAT",
  agent: "Ada",
  content: "Hello",
  detail: "",
  success: true,
  timestamp: "2026-12-23T00:00:00Z",
  completedAt: null,
};

const PROVIDER = {
  model: "llama",
  baseUrl: "http://localhost:11434",
  apiKey: null,
  apiType: "OLLAMA",
};

describe("REST response schemas", () => {
  it("accept valid bodies", () => {
    expect(
      ROOMS_LIST_RESPONSE_SCHEMA.safeParse({ rooms: [ROOM] }).success,
    ).toBe(true);
    expect(ROOM_ENVELOPE_SCHEMA.safeParse({ room: ROOM }).success).toBe(true);
    expect(ROOM_EVENT_ENVELOPE_SCHEMA.safeParse({ event: EVENT }).success).toBe(
      true,
    );
    expect(
      SETTINGS_ENVELOPE_SCHEMA.safeParse({
        settings: { low: PROVIDER, high: PROVIDER, updatedAt: "now" },
      }).success,
    ).toBe(true);
    expect(
      PROVIDER_MODELS_RESPONSE_SCHEMA.safeParse({ models: [{ id: "m" }] })
        .success,
    ).toBe(true);
    expect(
      WORKSPACE_FILES_RESPONSE_SCHEMA.safeParse({
        files: [{ path: "a.txt", sizeBytes: 3 }],
      }).success,
    ).toBe(true);
    expect(
      ROOM_STATE_RESPONSE_SCHEMA.safeParse({ roomState: "DEACTIVATED" })
        .success,
    ).toBe(true);
    expect(ERROR_BODY_SCHEMA.safeParse({ error: "boom" }).success).toBe(true);
  });

  it("reject malformed bodies", () => {
    expect(
      ROOMS_LIST_RESPONSE_SCHEMA.safeParse({ rooms: [{ code: "abc" }] })
        .success,
    ).toBe(false);
    expect(
      ROOM_ENVELOPE_SCHEMA.safeParse({ room: { ...ROOM, roomState: "OFF" } })
        .success,
    ).toBe(false);
    expect(
      ROOM_EVENT_ENVELOPE_SCHEMA.safeParse({
        event: { ...EVENT, sequence: "1" },
      }).success,
    ).toBe(false);
    expect(
      SETTINGS_ENVELOPE_SCHEMA.safeParse({ settings: { low: PROVIDER } })
        .success,
    ).toBe(false);
    expect(
      PROVIDER_MODELS_RESPONSE_SCHEMA.safeParse({ models: [{ id: 1 }] })
        .success,
    ).toBe(false);
    expect(
      WORKSPACE_FILES_RESPONSE_SCHEMA.safeParse({ files: [{ path: "a" }] })
        .success,
    ).toBe(false);
    expect(ROOM_STATE_RESPONSE_SCHEMA.safeParse({}).success).toBe(false);
    expect(ERROR_BODY_SCHEMA.safeParse({ error: 1 }).success).toBe(false);
  });
});

describe("WebSocket frame schema", () => {
  it("accepts every frame family", () => {
    const frames = [
      { type: "SNAPSHOT", room: ROOM, events: [EVENT], reports: [] },
      { type: "ROOM_STATE", state: "ACTIVE" },
      { type: "DEBATE_STATE", state: "PAUSED" },
      { type: "ROW_ADDED", event: EVENT },
      { type: "ROW_DELTA", id: 1, contentDelta: "x" },
      {
        type: "ROW_FINISHED",
        id: 1,
        content: "c",
        detail: "",
        success: true,
        completedAt: "now",
      },
      { type: "REPORT_STARTED", reportId: "r", sequence: 1 },
      { type: "REPORT_TOKEN", reportId: "r", delta: "t" },
      {
        type: "REPORT_COMPLETED",
        reportId: "r",
        sequence: 1,
        content: "c",
        success: true,
        completedAt: "now",
      },
    ];
    for (const frame of frames) {
      expect(WS_EVENT_SCHEMA.safeParse(frame).success).toBe(true);
    }
  });

  it("rejects a known tag with a wrong payload and an unknown tag", () => {
    expect(
      WS_EVENT_SCHEMA.safeParse({ type: "ROW_DELTA", id: "1" }).success,
    ).toBe(false);
    expect(WS_EVENT_SCHEMA.safeParse({ type: "ROW_ADDED" }).success).toBe(
      false,
    );
    expect(WS_EVENT_SCHEMA.safeParse({ type: "NOPE" }).success).toBe(false);
    expect(WS_EVENT_SCHEMA.safeParse("ROW_ADDED").success).toBe(false);
  });
});
