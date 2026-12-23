import type { ReactiveController, ReactiveControllerHost } from "lit";

type ScrollHandler = () => void;

/** Listens to the window's passive `scroll` events while the host is connected. */
export class WindowScrollController implements ReactiveController {
  // Nothing listens until `listen` is called.
  #onScroll: ScrollHandler | null = null;

  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  /** Sets what runs on each scroll. */
  listen(onScroll: ScrollHandler): this {
    this.#onScroll = onScroll;
    return this;
  }

  hostConnected(): void {
    if (this.#onScroll !== null) {
      globalThis.addEventListener("scroll", this.#onScroll, { passive: true });
    }
  }

  hostDisconnected(): void {
    if (this.#onScroll !== null) {
      globalThis.removeEventListener("scroll", this.#onScroll);
    }
  }
}
