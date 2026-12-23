import type { ReactiveController, ReactiveControllerHost } from "lit";

type TickHandler = () => void;

/**
 * Runs a callback on a fixed interval while the host is in the document:
 * once right away when it connects, then on every interval, and never
 * again once it leaves.
 */
export class IntervalController implements ReactiveController {
  #intervalMs: number = 0;
  // Nothing ticks until `schedule` is called.
  #onTick: TickHandler | null = null;
  #timer: number | null = null;

  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  /** Sets the interval and what runs on each tick. */
  schedule(intervalMs: number, onTick: TickHandler): this {
    this.#intervalMs = intervalMs;
    this.#onTick = onTick;
    return this;
  }

  hostConnected(): void {
    const onTick = this.#onTick;
    if (onTick === null) {
      return;
    }
    onTick();
    this.#timer = setInterval(onTick, this.#intervalMs);
  }

  hostDisconnected(): void {
    if (this.#timer !== null) {
      clearInterval(this.#timer);
      this.#timer = null;
    }
  }
}
