import type { AppRoute } from '../types'
import { escapeHtml } from '../utils'

interface NavbarProps {
  activeRoute: AppRoute
  searchQuery: string
  showSearch: boolean
}

const navViews: Array<{ id: AppRoute; label: string }> = [
  { id: '/home', label: 'Home' },
  { id: '/watchlist', label: 'Watchlist' },
  { id: '/yt-list', label: 'YouTube List' },
  { id: '/story-search', label: 'Story Search' },
  { id: '/login', label: 'Login/Profile' },
]

export function renderNavbar({ activeRoute, searchQuery, showSearch }: NavbarProps): string {
  return `
    <header class="fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-[var(--bg)]/95 backdrop-blur">
      <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
        <div class="flex min-w-[150px] items-center gap-3 sm:flex-none">
          <div class="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-black">C</div>
          <div>
            <p class="logo-text text-2xl leading-none text-white">CineList</p>
            <p class="text-[11px] uppercase tracking-[0.28em] text-[var(--text-secondary)]">Watch tracker</p>
          </div>
        </div>

        <div class="order-3 w-full sm:order-none sm:flex-1">
          ${
            showSearch
              ? `<label for="movieSearch" class="sr-only">Search movies</label>
                 <input
                   id="movieSearch"
                   type="search"
                   value="${escapeHtml(searchQuery)}"
                   placeholder="Search movies..."
                   class="w-full rounded-full border border-white/20 bg-[var(--panel)] px-4 py-2.5 text-sm text-white outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30"
                 />`
              : ''
          }
        </div>

        <button
          type="button"
          aria-label="Profile"
          class="action-btn ml-auto grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-[var(--panel)] text-sm font-semibold text-[var(--text-primary)]"
        >
          N
        </button>
      </div>

      <div class="border-t border-white/10">
        <nav class="hide-scrollbar mx-auto flex w-full max-w-6xl items-center gap-3 overflow-x-auto px-4 py-3 sm:px-6">
          ${navViews
            .map((view) => {
              const activeClasses =
                view.id === activeRoute
                  ? 'bg-[var(--accent)] text-black'
                  : 'bg-[var(--panel)] text-[var(--text-secondary)] hover:text-white'

              return `<button type="button" data-route="${view.id}" class="action-btn whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${activeClasses}">${view.label}</button>`
            })
            .join('')}
        </nav>
      </div>
    </header>
  `
}
