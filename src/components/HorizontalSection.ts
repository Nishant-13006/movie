import { escapeHtml } from '../utils'

interface HorizontalSectionProps {
  title: string
  items: string[]
  emptyMessage: string
  subtitle?: string
}

export function renderHorizontalSection({
  title,
  items,
  emptyMessage,
  subtitle,
}: HorizontalSectionProps): string {
  const cardsMarkup = items.join('')

  return `
    <section class="mt-10 w-full space-y-4">
      <div class="px-4">
        <h2 class="text-2xl font-bold text-[var(--text-primary)]">${escapeHtml(title)}</h2>
        ${subtitle ? `<p class="mt-1 text-sm text-[var(--text-secondary)]">${escapeHtml(subtitle)}</p>` : ''}
      </div>

      <div class="w-full rounded-2xl bg-[var(--panel)]/45 p-4 shadow-lg">
        <div class="hide-scrollbar flex gap-6 overflow-x-auto px-4 pb-2">
          ${cardsMarkup || `<p class="px-2 py-16 text-sm text-[var(--text-secondary)]">${escapeHtml(emptyMessage)}</p>`}
        </div>
      </div>
    </section>
  `
}
