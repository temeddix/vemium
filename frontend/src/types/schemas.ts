// Wire types matching the backend API. Shapes mirror the Rust models in
// `backend/src/models.rs` and `backend/src/streaming.rs` exactly; field
// names follow the camelCase convention emitted by serde. Every payload
// the backend sends has a Zod schema, and its TypeScript type is inferred
// from that schema, so the check and the type cannot drift apart.

import { z as zod } from "zod/mini";

/**
 * User-controlled lifecycle gate. `DEACTIVATED` is the strongest off-switch
 * in the system: while in this state the orchestrator does not advance
 * regardless of [`DebateState`]. Only the user (via the room menu) flips
 * this back to `ACTIVE`.
 */
export const ROOM_STATE_SCHEMA = zod.enum(["ACTIVE", "DEACTIVATED"]);

/**
 * Leader-controlled debate gate. Flipped by the leader's `pause_room` /
 * `resume_room` tools.
 */
export const DEBATE_STATE_SCHEMA = zod.enum(["RUNNING", "PAUSED"]);

export const API_TYPE_SCHEMA = zod.enum(["OLLAMA", "OPEN_ROUTER", "OPEN_AI"]);

export const PROVIDER_CONFIG_SCHEMA = zod.object({
  model: zod.string(),
  baseUrl: zod.string(),
  apiKey: zod.nullable(zod.string()),
  apiType: zod.optional(API_TYPE_SCHEMA),
});

export const APP_SETTINGS_SCHEMA = zod.object({
  low: PROVIDER_CONFIG_SCHEMA,
  high: PROVIDER_CONFIG_SCHEMA,
  updatedAt: zod.string(),
});

export const PROVIDER_MODEL_OPTION_SCHEMA = zod.object({ id: zod.string() });

export const PROVIDER_MODELS_RESPONSE_SCHEMA = zod.object({
  models: zod.array(PROVIDER_MODEL_OPTION_SCHEMA),
});

export const ROOM_SCHEMA = zod.object({
  code: zod.string(),
  topic: zod.string(),
  goal: zod.string(),
  instruction: zod.nullable(zod.string()),
  roomState: ROOM_STATE_SCHEMA,
  debateState: DEBATE_STATE_SCHEMA,
  chatIntervalSeconds: zod.number(),
  steeringIntervalSeconds: zod.number(),
  reportScheduleCron: zod.string(),
  reportScheduleLabel: zod.string(),
  pythonTimeoutSeconds: zod.number(),
  resumeScheduleCron: zod.string(),
  resumeScheduleLabel: zod.string(),
  createdAt: zod.string(),
  updatedAt: zod.string(),
});

/**
 * Categorisation of a row in the room timeline. Bubble kinds
 * (`AGENT_CHAT`/`LEADER_NOTE`/`USER_CHAT`) render as full chat bubbles with
 * `content` always visible. Side-row kinds (`THINKING`, `INLINE_NOTE`)
 * render as dim breadcrumbs next to the author's avatar; their `detail`
 * body shows inline only while `status === "streaming"` and is hidden
 * behind a click-to-open dialog once `done`.
 */
export const ROOM_EVENT_KIND_SCHEMA = zod.enum([
  "AGENT_CHAT",
  "LEADER_NOTE",
  "USER_CHAT",
  "THINKING",
  "INLINE_NOTE",
  "SUMMARY",
]);

/**
 * One row in `room_events`. The same shape covers chat bubbles, thinking
 * rows, and tool inline notes - they only differ by `kind` and which of
 * `content` / `detail` carries the body.
 *
 * `content` is the bubble text for chat kinds and the breadcrumb label for
 * thinking and inline notes. `detail` is the click-to-reveal body for those
 * side rows and is empty for bubbles. `timestamp` is when the row was first
 * inserted.
 *
 * `completedAt === null` means the row is still streaming. Once set,
 * `success` distinguishes a clean finish (`true`) from a failure (`false`).
 */
export const ROOM_EVENT_SCHEMA = zod.object({
  id: zod.nullable(zod.number()),
  roomCode: zod.string(),
  sequence: zod.number(),
  kind: ROOM_EVENT_KIND_SCHEMA,
  agent: zod.nullable(zod.string()),
  content: zod.string(),
  detail: zod.string(),
  success: zod.boolean(),
  timestamp: zod.string(),
  completedAt: zod.nullable(zod.string()),
});

export const ROOM_REPORT_SCHEMA = zod.object({
  id: zod.number(),
  roomCode: zod.string(),
  sequence: zod.number(),
  content: zod.string(),
  startedAt: zod.string(),
  completedAt: zod.nullable(zod.string()),
  success: zod.boolean(),
});

// -- WebSocket events -----------------------------------------------------

/**
 * First frame on every connect. Carries the room state, the persisted
 * event log (including any rows still streaming - their `completedAt` is
 * `null` and clients reattach to them with subsequent row deltas),
 * and the report list.
 */
export const WS_SNAPSHOT_SCHEMA = zod.object({
  type: zod.literal("SNAPSHOT"),
  room: ROOM_SCHEMA,
  events: zod.array(ROOM_EVENT_SCHEMA),
  reports: zod.array(ROOM_REPORT_SCHEMA),
});

export const WS_ROOM_STATE_SCHEMA = zod.object({
  type: zod.literal("ROOM_STATE"),
  state: ROOM_STATE_SCHEMA,
});

export const WS_DEBATE_STATE_SCHEMA = zod.object({
  type: zod.literal("DEBATE_STATE"),
  state: DEBATE_STATE_SCHEMA,
});

/**
 * A new row appeared. The full row is sent so the client renders it
 * without waiting for any deltas. May arrive already finished (e.g. a
 * one-shot user message) or still streaming (`completedAt === null`).
 */
export const WS_ROW_ADDED_SCHEMA = zod.object({
  type: zod.literal("ROW_ADDED"),
  event: ROOM_EVENT_SCHEMA,
});

/** Appends to a streaming row's `content` and/or `detail`. */
export const WS_ROW_DELTA_SCHEMA = zod.object({
  type: zod.literal("ROW_DELTA"),
  id: zod.number(),
  contentDelta: zod.optional(zod.string()),
  detailDelta: zod.optional(zod.string()),
});

/** Streaming row reached terminal state. Carries the final body. */
export const WS_ROW_FINISHED_SCHEMA = zod.object({
  type: zod.literal("ROW_FINISHED"),
  id: zod.number(),
  content: zod.string(),
  detail: zod.string(),
  success: zod.boolean(),
  completedAt: zod.string(),
});

export const WS_REPORT_STARTED_SCHEMA = zod.object({
  type: zod.literal("REPORT_STARTED"),
  reportId: zod.string(),
  sequence: zod.number(),
});

export const WS_REPORT_TOKEN_SCHEMA = zod.object({
  type: zod.literal("REPORT_TOKEN"),
  reportId: zod.string(),
  delta: zod.string(),
});

export const WS_REPORT_COMPLETED_SCHEMA = zod.object({
  type: zod.literal("REPORT_COMPLETED"),
  reportId: zod.string(),
  sequence: zod.number(),
  content: zod.string(),
  success: zod.boolean(),
  completedAt: zod.string(),
});

/** Every frame the backend's `WsEvent` can send, told apart by `type`. */
export const WS_EVENT_SCHEMA = zod.discriminatedUnion("type", [
  WS_SNAPSHOT_SCHEMA,
  WS_ROOM_STATE_SCHEMA,
  WS_DEBATE_STATE_SCHEMA,
  WS_ROW_ADDED_SCHEMA,
  WS_ROW_DELTA_SCHEMA,
  WS_ROW_FINISHED_SCHEMA,
  WS_REPORT_STARTED_SCHEMA,
  WS_REPORT_TOKEN_SCHEMA,
  WS_REPORT_COMPLETED_SCHEMA,
]);

// -- Responses ------------------------------------------------------------

export const ROOMS_LIST_RESPONSE_SCHEMA = zod.object({
  rooms: zod.array(ROOM_SCHEMA),
});

/** A single room, as the room endpoints answer and the room dialogs announce. */
export const ROOM_ENVELOPE_SCHEMA = zod.object({ room: ROOM_SCHEMA });

export const SETTINGS_ENVELOPE_SCHEMA = zod.object({
  settings: APP_SETTINGS_SCHEMA,
});

export const WORKSPACE_FILE_SCHEMA = zod.object({
  path: zod.string(),
  sizeBytes: zod.number(),
});

export const WORKSPACE_FILES_RESPONSE_SCHEMA = zod.object({
  files: zod.array(WORKSPACE_FILE_SCHEMA),
});

/** The room-state answer of the activate and deactivate endpoints. */
export const ROOM_STATE_RESPONSE_SCHEMA = zod.object({
  roomState: ROOM_STATE_SCHEMA,
});

/** The single-event answer of the room event endpoint. */
export const ROOM_EVENT_ENVELOPE_SCHEMA = zod.object({
  event: ROOM_EVENT_SCHEMA,
});

/** An error answer's body, `{ "error": "..." }`. */
export const ERROR_BODY_SCHEMA = zod.object({ error: zod.string() });
