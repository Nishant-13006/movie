import type { AppRoute } from '../types'

interface NavbarProps {
  activeRoute: AppRoute
}

const navViews: Array<{ id: AppRoute; label: string }> = [
  { id: '/home', label: 'Home' },
  { id: '/watchlist', label: 'Watchlist' },
  { id: '/yt-list', label: 'YT List' },
  { id: '/story-search', label: 'Story Search' },
]

export function renderNavbar({ activeRoute }: NavbarProps): string {
  return `
    <header class="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[var(--bg)]/95 backdrop-blur">
      <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div class="flex items-center gap-3">
          <div class="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-black">C</div>
          <div>
            <p class="logo-text text-2xl leading-none text-white">CineList</p>
            <p class="text-[11px] uppercase tracking-[0.28em] text-[var(--text-secondary)]">Watch tracker</p>
          </div>
        </div>

        <button type="button" data-logout="true" class="action-btn rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-black">Logout</button>
      </div>

      <div class="border-t border-white/10 bg-[var(--bg)]/95">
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
