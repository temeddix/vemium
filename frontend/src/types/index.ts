// Wire types matching the backend API. Shapes mirror the Rust models in
// `backend/src/models.rs` and `backend/src/streaming.rs` exactly; field
// names follow the camelCase convention emitted by serde. Payload schemas are
// in `schemas.ts`, and the types inferred from them in `schema-types.ts`.

import type { ProviderConfig, Room, RoomEvent } from "./schema-types.ts";

export {
  API_TYPE_SCHEMA,
  APP_SETTINGS_SCHEMA,
  DEBATE_STATE_SCHEMA,
  ERROR_BODY_SCHEMA,
  PROVIDER_CONFIG_SCHEMA,
  PROVIDER_MODELS_RESPONSE_SCHEMA,
  PROVIDER_MODEL_OPTION_SCHEMA,
  ROOMS_LIST_RESPONSE_SCHEMA,
  ROOM_ENVELOPE_SCHEMA,
  ROOM_EVENT_ENVELOPE_SCHEMA,
  ROOM_EVENT_KIND_SCHEMA,
  ROOM_EVENT_SCHEMA,
  ROOM_REPORT_SCHEMA,
  ROOM_SCHEMA,
  ROOM_STATE_RESPONSE_SCHEMA,
  ROOM_STATE_SCHEMA,
  SETTINGS_ENVELOPE_SCHEMA,
  WORKSPACE_FILES_RESPONSE_SCHEMA,
  WORKSPACE_FILE_SCHEMA,
  WS_DEBATE_STATE_SCHEMA,
  WS_EVENT_SCHEMA,
  WS_REPORT_COMPLETED_SCHEMA,
  WS_REPORT_STARTED_SCHEMA,
  WS_REPORT_TOKEN_SCHEMA,
  WS_ROOM_STATE_SCHEMA,
  WS_ROW_ADDED_SCHEMA,
  WS_ROW_DELTA_SCHEMA,
  WS_ROW_FINISHED_SCHEMA,
  WS_SNAPSHOT_SCHEMA,
} from "./schemas.ts";
export type {
  ApiType,
  AppSettings,
  DebateState,
  ErrorBody,
  ProviderConfig,
  ProviderModelOption,
  ProviderModelsResponse,
  Room,
  RoomEnvelope,
  RoomEvent,
  RoomEventEnvelope,
  RoomEventKind,
  RoomReport,
  RoomState,
  RoomStateResponse,
  RoomsListResponse,
  SettingsEnvelope,
  WorkspaceFile,
  WorkspaceFilesResponse,
  WsDebateState,
  WsEvent,
  WsReportCompleted,
  WsReportStarted,
  WsReportToken,
  WsRoomState,
  WsRowAdded,
  WsRowDelta,
  WsRowFinished,
  WsSnapshot,
} from "./schema-types.ts";

export interface UpdateAppSettingsRequest {
  low?: ProviderConfig;
  high?: ProviderConfig;
}

// -- Request DTOs ---------------------------------------------------------

export interface CreateMessageRequest {
  content: string;
}

export interface CreateRoomRequest {
  topic: string;
  goal: string;
  instruction: string | null;
  chatIntervalSeconds?: number;
  steeringIntervalSeconds?: number;
  reportScheduleCron?: string;
  reportScheduleLabel?: string;
  pythonTimeoutSeconds?: number;
  resumeScheduleCron?: string;
  resumeScheduleLabel?: string;
}

/** Every editable room field; the settings dialog sends them all. */
export interface UpdateRoomRequest {
  topic: string;
  goal: string;
  instruction: string | null;
  chatIntervalSeconds: number;
  steeringIntervalSeconds: number;
  reportScheduleCron: string;
  reportScheduleLabel: string;
  pythonTimeoutSeconds: number;
  resumeScheduleCron: string;
  resumeScheduleLabel: string;
}

// -- Live in-memory state -------------------------------------------------

export interface ReportBuffer {
  reportId: string;
  sequence: number;
  content: string;
  success: boolean;
  completedAt: string | null;
}

/**
 * Aggregated per-room view that the dashboard renders. Built from the
 * snapshot's events plus any live row frames that arrive after subscribe.
 * Never sent over the wire.
 */
export interface RoomView {
  room: Room;
  /** Every row in the timeline, sorted by `sequence`. Includes streaming
   * rows: their `completedAt` is `null` until the matching `rowFinished`
   * frame arrives. */
  events: RoomEvent[];
  reports: ReportBuffer[];
}
