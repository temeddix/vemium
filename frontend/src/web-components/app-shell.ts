import { Router } from "@lit-labs/router";
import { css, html, LitElement, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";

import "./dashboard-provider.ts";
import "./room-chat-page.ts";
import "./room-list-page.ts";
import "./settings-page.ts";

declare global {
  interface HTMLElementTagNameMap {
    "te-app-shell": AppShellElement;
  }
}

/**
 * Top-level component. Wraps the routed outlet in the dashboard provider
 * so context (the shared store) is available everywhere underneath. The
 * router is owned here so the URL is the single source of truth for
 * which page is shown.
 */
@customElement("te-app-shell")
export class AppShellElement extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }
  `;

  #router: Router;

  constructor() {
    super();
    this.#router = new Router(this, [
      {
        path: "/",
        render: (): TemplateResult =>
          html`
          <te-room-list-page></te-room-list-page>
        `,
      },
      {
        path: "/settings",
        render: (): TemplateResult =>
          html`
          <te-settings-page></te-settings-page>
        `,
      },
      {
        path: "/:code",
        render: (params): TemplateResult => {
          const code = params["code"] ?? "";
          return html`
          <te-room-chat-page code="${code}"></te-room-chat-page>
        `;
        },
      },
    ]);
  }

  override render(): TemplateResult {
    const outlet = this.#router.outlet();
    return html`
      <te-dashboard-provider>
        ${outlet}
      </te-dashboard-provider>
    `;
  }
}
