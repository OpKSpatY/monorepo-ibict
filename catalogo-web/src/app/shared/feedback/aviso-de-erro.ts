import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-aviso-de-erro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      role="alert"
      class="flex flex-col gap-3 rounded-card border-2 border-erro bg-erro-fundo p-4 lg:p-6"
    >
      <div class="flex items-start gap-2.5">
        <svg
          aria-hidden="true"
          focusable="false"
          class="mt-0.5 size-6 shrink-0 text-erro"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.25"
          stroke-linecap="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 7v6M12 17h.01" />
        </svg>
        <ng-content select="[tituloDoAviso]" />
      </div>
      <ng-content />
    </div>
  `,
})
export class AvisoDeErro {}
