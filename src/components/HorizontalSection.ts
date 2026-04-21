import { escapeHtml } from '../utils'

interface HorizontalSectionProps {
  title: string
  cardsMarkup: string
  emptyMessage: string
  subtitle?: string
}

export function renderHorizontalSection({
  title,
  cardsMarkup,
  emptyMessage,
  subtitle,
}: HorizontalSectionProps): string {
  return `
    <section class="mt-10 w-full space-y-4">
      <div class="px-1 sm:px-2">
        <h2 class="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">${escapeHtml(title)}</h2>
        ${subtitle ? `<p class="mt-1 text-sm text-[var(--text-secondary)]">${escapeHtml(subtitle)}</p>` : ''}
      </div>

      <div class="w-full rounded-2xl bg-[var(--panel)]/45 p-4 shadow-md sm:p-5">
        <div class="hide-scrollbar flex gap-5 overflow-x-auto px-1 pb-2 sm:gap-6 sm:px-2">
          ${cardsMarkup || `<p class="px-2 py-16 text-sm text-[var(--text-secondary)]">${escapeHtml(emptyMessage)}</p>`}
        </div>
      </div>
    </section>
  `
}
