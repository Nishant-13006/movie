import type { Movie } from '../types'
import { escapeHtml } from '../utils'

interface MovieCardProps {
  movie: Movie
  isInWatchlist: boolean
}

export function renderMovieCard({ movie, isInWatchlist }: MovieCardProps): string {
  const actionMarkup = isInWatchlist
    ? '<span class="rounded-md bg-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">In watchlist</span>'
    : `<button type="button" data-add-id="${movie.id}" class="action-btn rounded-md bg-[var(--accent)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-black">+ Watchlist</button>`

  return `
    <article class="movie-card group h-[300px] w-[160px] flex-shrink-0 overflow-hidden rounded-xl bg-[var(--panel)] shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-[0_20px_34px_rgba(245,197,24,0.25)] sm:h-[350px] sm:w-[210px]">
      <div class="h-[80%] w-full overflow-hidden">
        <img src="${movie.poster}" alt="${escapeHtml(movie.title)} poster" class="h-full w-full object-cover" loading="lazy" />
      </div>
      <div class="flex h-[20%] flex-col justify-between gap-1 p-2.5">
        <p class="truncate text-sm font-semibold text-[var(--text-primary)]" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</p>
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] text-[var(--text-secondary)]">Rating: ${escapeHtml(movie.rating)}</span>
          ${actionMarkup}
        </div>
      </div>
    </article>
  `
}
