import type { WatchlistEntry } from '../types'
import { escapeHtml } from '../utils'

interface WatchlistItemProps {
  entry: WatchlistEntry
  isFirst: boolean
  isLast: boolean
}

export function renderWatchlistItem({ entry, isFirst, isLast }: WatchlistItemProps): string {
  return `
    <article class="h-[92px] w-full overflow-hidden rounded-xl bg-[var(--panel)] shadow-md">
      <div class="flex h-full items-center">
        <img src="${entry.poster}" alt="${escapeHtml(entry.title)} poster" class="h-full w-[64px] object-cover" loading="lazy" />

        <div class="min-w-0 flex-1 px-4">
          <p class="truncate text-lg font-semibold text-[var(--text-primary)]" title="${escapeHtml(entry.title)}">${escapeHtml(entry.title)}</p>
          <p class="truncate text-sm text-[var(--text-secondary)]">
            ${entry.watched ? 'Status: Watched' : 'Status: Pending'}
            ${entry.notes ? `- ${escapeHtml(entry.notes)}` : ''}
          </p>
        </div>

        <div class="mr-3 flex items-center gap-2">
          <button type="button" data-up-id="${entry.id}" ${
    isFirst ? 'disabled' : ''
  } class="action-btn h-9 w-9 rounded-md border border-white/20 bg-transparent text-base text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40">&uarr;</button>
          <button type="button" data-down-id="${entry.id}" ${
    isLast ? 'disabled' : ''
  } class="action-btn h-9 w-9 rounded-md border border-white/20 bg-transparent text-base text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40">&darr;</button>
          <button type="button" data-toggle-id="${entry.id}" class="action-btn rounded-md ${
    entry.watched ? 'bg-white/10 text-white' : 'bg-[var(--accent)] text-black'
  } px-3 py-1.5 text-sm font-semibold">${entry.watched ? 'Unwatch' : 'Watched'}</button>
          <button type="button" data-remove-id="${entry.id}" class="action-btn rounded-md border border-white/20 bg-transparent px-3 py-1.5 text-sm font-semibold text-[var(--text-primary)]">Remove</button>
        </div>
      </div>
    </article>
  `
}
