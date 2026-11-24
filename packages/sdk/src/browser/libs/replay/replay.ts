import {
  REPLAY_EVENT_TAGS,
  REPLAY_LABEL_MAX_LENGTH,
  REPLAY_MAX_SESSION_MS,
  REPLAY_URL_MAX_LENGTH,
  type ReplayBreadcrumbPayload,
  type ReplayErrorPayload,
  type ReplaySegmentHeader,
} from "@openperf/shared/replays";
import { filterUrl } from "@openperf/shared/url-filter";

import type { User } from "../../../core";
import { type Session, type SessionMode, writeSession } from "../session";
import {
  EVENT_TYPE_CUSTOM,
  EVENT_TYPE_FULL_SNAPSHOT,
  EVENT_TYPE_META,
  REPLAY_BUFFER_WINDOW_MS,
  REPLAY_FLUSH_INTERVAL_MS,
  REPLAY_MAX_RESUME_DELAY_MS,
} from "./constants";
import { measureSegment } from "./measure-segment";
import { readEventField } from "./read-event-field";
import type { ReplayTransport } from "./replay-transport";
import { scrubEvent } from "./scrub-event";
import type { ReplayContext, ReplayEvent, ReplayRecorder } from "./types";

const truncateUser = (user: User): ReplaySegmentHeader["user"] => {
  const truncated = {
    ...(typeof user.avatar === "string"
      ? { avatar: user.avatar.slice(0, REPLAY_URL_MAX_LENGTH) }
      : {}),
    ...(typeof user.email === "string"
      ? { email: user.email.slice(0, REPLAY_LABEL_MAX_LENGTH) }
      : {}),
    ...(typeof user.id === "string" ? { id: user.id.slice(0, REPLAY_LABEL_MAX_LENGTH) } : {}),
    ...(typeof user.name === "string" ? { name: user.name.slice(0, REPLAY_LABEL_MAX_LENGTH) } : {}),
    ...(typeof user.url === "string" ? { url: user.url.slice(0, REPLAY_URL_MAX_LENGTH) } : {}),
  };

  return Object.keys(truncated).length > 0 ? truncated : undefined;
};

export interface ReplayParams {
  getContext: () => ReplayContext;
  recorder: ReplayRecorder;
  session: Session;
  transport: Pick<ReplayTransport, "send">;
}

export class Replay {
  private events: ReplayEvent[] = [];
  private failures = 0;
  private gaps = 0;
  private hasSnapshot = false;
  private lastInteractionMs: number | undefined;
  private mode: SessionMode;
  private previousWindow: ReplayEvent[] = [];
  private resumeAtMs: number | undefined;
  private session: Session;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private windowStartedAtMs = 0;

  constructor(private readonly params: ReplayParams) {
    this.mode = params.session.mode;
    this.session = params.session;
  }

  private addCustomEvent(tag: string, payload: unknown): void {
    this.handleEvent(
      { data: { payload, tag }, timestamp: Date.now(), type: EVENT_TYPE_CUSTOM },
      false,
    );
  }

  private appendEvent(event: ReplayEvent): void {
    if (!this.hasSnapshot) {
      this.events = this.events.filter((buffered) => {
        return event.timestamp - buffered.timestamp <= REPLAY_BUFFER_WINDOW_MS;
      });
    }

    this.events.push(scrubEvent(event));
    this.hasSnapshot ||= event.type === EVENT_TYPE_FULL_SNAPSHOT;
  }

  private bufferEvent(event: ReplayEvent, isCheckout: boolean): void {
    const last = this.events.at(-1);

    if (this.hasSnapshot && last && event.timestamp - last.timestamp > REPLAY_BUFFER_WINDOW_MS) {
      this.events = [];
      this.previousWindow = [];
      this.params.recorder.takeFullSnapshot();

      if (event.type === EVENT_TYPE_CUSTOM) {
        this.appendEvent(event);
      }

      return;
    }

    if (event.type === EVENT_TYPE_META) {
      this.windowStartedAtMs = event.timestamp;

      if (isCheckout) {
        this.previousWindow = this.events;
        this.events = [];
      }
    }

    this.appendEvent(event);

    if (
      this.hasSnapshot &&
      !isCheckout &&
      event.timestamp - this.windowStartedAtMs > REPLAY_BUFFER_WINDOW_MS
    ) {
      this.params.recorder.takeFullSnapshot();
    }
  }

  private handleEvent(event: ReplayEvent, isCheckout: boolean): void {
    if (this.mode === "error") {
      this.bufferEvent(event, isCheckout);
      return;
    }

    if (this.mode === "off") {
      return;
    }

    if (event.timestamp - this.session.startedAtMs > REPLAY_MAX_SESSION_MS) {
      this.stop();
      return;
    }

    if (this.resumeAtMs !== undefined && event.type !== EVENT_TYPE_CUSTOM) {
      if (event.timestamp >= this.resumeAtMs) {
        this.resumeAtMs = undefined;
        this.params.recorder.takeFullSnapshot();
      }

      return;
    }

    const [first] = this.events;

    if (first && event.timestamp - first.timestamp > REPLAY_FLUSH_INTERVAL_MS) {
      void this.flush(false);
    }

    this.appendEvent(event);

    if (this.hasSnapshot) {
      this.timer ??= setTimeout(() => void this.flush(false), REPLAY_FLUSH_INTERVAL_MS);
    }
  }

  private stop(): void {
    this.params.recorder.stop();
    clearTimeout(this.timer);
    this.timer = undefined;
    this.mode = "off";
    this.events = [];
    this.previousWindow = [];
    this.session = { ...this.session, mode: "off" };
    writeSession(this.session);
  }

  private suspend(retryAfterMs = 0): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.events = this.events.filter((event) => event.type === EVENT_TYPE_CUSTOM);
    this.hasSnapshot = false;
    this.resumeAtMs =
      Date.now() +
      Math.max(
        Math.min(REPLAY_FLUSH_INTERVAL_MS * 2 ** this.failures, REPLAY_MAX_RESUME_DELAY_MS),
        retryAfterMs,
      );
    this.failures += 1;
    this.gaps += 1;
  }

  addBreadcrumb(breadcrumb: ReplayBreadcrumbPayload): void {
    this.addCustomEvent(REPLAY_EVENT_TAGS.breadcrumb, breadcrumb);
  }

  captureError(error: ReplayErrorPayload): void {
    if (this.mode === "off") {
      return;
    }

    this.addCustomEvent(REPLAY_EVENT_TAGS.error, error);

    if (this.mode === "error") {
      this.mode = "session";
      this.events = [...this.previousWindow, ...this.events];
      this.previousWindow = [];
      void this.flush(false);
    }
  }

  async flush(keepalive: boolean): Promise<void> {
    clearTimeout(this.timer);
    this.timer = undefined;

    const [first] = this.events;
    const last = this.events.at(-1);

    if (this.mode !== "session" || !this.hasSnapshot || !first || !last) {
      return;
    }

    const events = this.events;
    const gaps = this.gaps;
    const measure = measureSegment({ events, lastInteractionMs: this.lastInteractionMs });
    const { environment, release, user } = this.params.getContext();
    const headerUser = user ? truncateUser(user) : undefined;
    const href = events
      .filter((event) => event.type === EVENT_TYPE_META)
      .map((event) => readEventField(event, "href"))
      .find((value) => typeof value === "string");
    const segment = this.session.segment;

    this.events = [];
    this.lastInteractionMs = measure.lastInteractionMs;
    this.session = {
      ...this.session,
      mode: "session",
      seenAtMs: last.timestamp,
      segment: segment + 1,
    };
    writeSession(this.session);

    const result = await this.params.transport.send({
      events,
      header: {
        activeMs: measure.activeMs,
        clicks: measure.clicks,
        endedAt: last.timestamp,
        ...(environment === undefined
          ? {}
          : { environment: environment.slice(0, REPLAY_LABEL_MAX_LENGTH) }),
        errors: events.filter((event) => {
          return readEventField(event, "tag") === REPLAY_EVENT_TAGS.error;
        }).length,
        ...(release === undefined ? {} : { release: release.slice(0, REPLAY_LABEL_MAX_LENGTH) }),
        segment,
        sessionId: this.session.id,
        startedAt: first.timestamp,
        url: (href ?? filterUrl({ filteredQueryParams: null, url: location.href })).slice(
          0,
          REPLAY_URL_MAX_LENGTH,
        ),
        ...(headerUser ? { user: headerUser } : {}),
        viewport: { height: innerHeight, width: innerWidth },
      },
      keepalive,
    });

    if (result.status === "rejected") {
      this.stop();
    }

    if (result.status === "sent") {
      this.failures = 0;
    }

    if (result.status === "failed" && this.mode === "session") {
      if (gaps === this.gaps) {
        this.suspend(result.retryAfterMs);
      } else if (result.retryAfterMs !== undefined && this.resumeAtMs !== undefined) {
        this.resumeAtMs = Math.max(this.resumeAtMs, Date.now() + result.retryAfterMs);
      }
    }
  }

  start(): void {
    this.params.recorder.start({
      emit: (event, isCheckout) => this.handleEvent(event, isCheckout),
    });
  }
}
