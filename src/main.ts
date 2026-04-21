import './style.css'
import { renderHorizontalSection } from './components/HorizontalSection'
import { renderMovieCard } from './components/MovieCard'
import { renderNavbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { renderYouTubeCard } from './components/YouTubeCard'
import { renderWatchlistItem } from './components/WatchlistItem'
import { movieCatalog } from './data/movies'
import { upcomingNews } from './data/upcoming'
import { defaultYoutubeWishlist } from './data/youtube'
import { escapeHtml } from './utils'
import type {
  AppRoute,
  Movie,
  StoryMovie,
  WatchlistEntry,
  YouTubeEntry,
} from './types'

const AUTH_STORAGE_KEY = 'isLoggedIn'
const WATCHLIST_STORAGE_KEY = 'cinelist-watchlist-v1'
const YOUTUBE_STORAGE_KEY = 'cinelist-youtube-watchlist-v1'

const protectedRoutes: AppRoute[] = ['/home', '/watchlist', '/yt-list', '/story-search']

const storyMoviePool: StoryMovie[] = [
  {
    id: 'wall-e',
    title: 'WALL-E',
    rating: '8.4/10',
    poster: 'https://picsum.photos/seed/wall-e-film/300/450',
    description: 'A lonely robot on Earth follows a probe into space and finds hope.',
  },
  {
    id: 'interstellar',
    title: 'Interstellar',
    rating: '8.7/10',
    poster: 'https://picsum.photos/seed/interstellar-film/300/450',
    description: 'A team journeys through a wormhole to save humanity from extinction.',
  },
  {
    id: 'ex-machina',
    title: 'Ex Machina',
    rating: '7.7/10',
    poster: 'https://picsum.photos/seed/ex-machina-film/300/450',
    description: 'A programmer tests an advanced humanoid AI in an isolated lab.',
  },
  {
    id: 'gravity',
    title: 'Gravity',
    rating: '7.7/10',
    poster: 'https://picsum.photos/seed/gravity-film/300/450',
    description: 'Astronauts struggle to survive after debris destroys their shuttle.',
  },
  {
    id: 'moon',
    title: 'Moon',
    rating: '7.8/10',
    poster: 'https://picsum.photos/seed/moon-film/300/450',
    description: 'A lunar worker nearing the end of his contract discovers a mystery.',
  },
]

const rootElement = document.querySelector<HTMLDivElement>('#app')
if (!rootElement) {
  throw new Error('Unable to find #app root element')
}

const appRoot: HTMLDivElement = rootElement

let currentRoute: AppRoute = resolveRoute(normalizeRoute(window.location.pathname))
let storyQuery = ''
let watchlist: WatchlistEntry[] = loadWatchlist()
let youtubeWatchlist: YouTubeEntry[] = loadYoutubeWatchlist()

if (window.location.pathname !== currentRoute) {
  window.history.replaceState({}, '', currentRoute)
}

function normalizeRoute(pathname: string): AppRoute {
  const trimmedPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  switch (trimmedPath) {
    case '/':
    case '/home':
    case '/watchlist':
    case '/yt-list':
    case '/story-search':
    case '/login':
    case '/signup':
      return trimmedPath
    default:
      return '/'
  }
}

function isLoggedIn(): boolean {
  return localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
}

function isProtectedRoute(route: AppRoute): boolean {
  return protectedRoutes.includes(route)
}

function resolveRoute(route: AppRoute): AppRoute {
  const loggedIn = isLoggedIn()
  const resolvedProtectedRoute = ProtectedRoute({
    route,
    isAuthenticated: loggedIn,
    protectedRoutes,
    redirectTo: '/login',
  })

  if (resolvedProtectedRoute !== route) {
    return resolvedProtectedRoute
  }

  if ((route === '/login' || route === '/signup') && loggedIn) {
    return '/home'
  }

  return route
}

function navigateTo(route: AppRoute, replaceHistory = false): void {
  const resolvedRoute = resolveRoute(route)
  const method = replaceHistory ? 'replaceState' : 'pushState'

  if (window.location.pathname !== resolvedRoute) {
    window.history[method]({}, '', resolvedRoute)
  }

  currentRoute = resolvedRoute
  renderApp()
}

function toWatchlistEntry(movie: Movie): WatchlistEntry {
  return {
    ...movie,
    watched: false,
    notes: '',
  }
}

function defaultWatchlist(): WatchlistEntry[] {
  return movieCatalog.slice(0, 3).map(toWatchlistEntry)
}

function loadWatchlist(): WatchlistEntry[] {
  const stored = localStorage.getItem(WATCHLIST_STORAGE_KEY)
  if (!stored) {
    return defaultWatchlist()
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return defaultWatchlist()
    }

    const entries = parsed
      .filter((entry): entry is WatchlistEntry => {
        if (typeof entry !== 'object' || entry === null) {
          return false
        }

        const candidate = entry as Partial<WatchlistEntry>
        return (
          typeof candidate.id === 'string' &&
          typeof candidate.title === 'string' &&
          typeof candidate.rating === 'string' &&
          typeof candidate.poster === 'string' &&
          typeof candidate.watched === 'boolean'
        )
      })
      .map((entry) => ({
        ...entry,
        notes: typeof entry.notes === 'string' ? entry.notes : '',
      }))

    return entries.length ? entries : defaultWatchlist()
  } catch {
    return defaultWatchlist()
  }
}

function loadYoutubeWatchlist(): YouTubeEntry[] {
  const stored = localStorage.getItem(YOUTUBE_STORAGE_KEY)
  if (!stored) {
    return [...defaultYoutubeWishlist]
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return [...defaultYoutubeWishlist]
    }

    const entries = parsed.filter((entry): entry is YouTubeEntry => {
      if (typeof entry !== 'object' || entry === null) {
        return false
      }

      const candidate = entry as Partial<YouTubeEntry>
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.title === 'string' &&
        typeof candidate.link === 'string' &&
        typeof candidate.thumbnail === 'string'
      )
    })

    return entries.length ? entries : [...defaultYoutubeWishlist]
  } catch {
    return [...defaultYoutubeWishlist]
  }
}

function saveWatchlist(): void {
  localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist))
}

function saveYoutubeWatchlist(): void {
  localStorage.setItem(YOUTUBE_STORAGE_KEY, JSON.stringify(youtubeWatchlist))
}

function createCustomMovie(title: string): Movie {
  return {
    id: `custom-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    title,
    rating: 'Unrated',
    poster: `https://picsum.photos/seed/${encodeURIComponent(title.toLowerCase().replaceAll(' ', '-'))}/300/450`,
  }
}

function findMovieById(id: string): Movie | undefined {
  return movieCatalog.find((movie) => movie.id === id) ?? storyMoviePool.find((movie) => movie.id === id)
}

function addToWatchlist(movie: Movie): void {
  const normalizedTitle = movie.title.toLowerCase().trim()
  const exists = watchlist.some((entry) => entry.title.toLowerCase().trim() === normalizedTitle)
  if (exists) {
    renderApp()
    return
  }

  watchlist = [...watchlist, { ...movie, watched: false, notes: '' }]
  saveWatchlist()
  renderApp()
}

function removeFromWatchlist(id: string): void {
  watchlist = watchlist.filter((entry) => entry.id !== id)
  saveWatchlist()
  renderApp()
}

function toggleWatched(id: string): void {
  watchlist = watchlist.map((entry) =>
    entry.id === id ? { ...entry, watched: !entry.watched } : entry,
  )
  saveWatchlist()
  renderApp()
}

function moveWatchlistItem(id: string, direction: -1 | 1): void {
  const currentIndex = watchlist.findIndex((entry) => entry.id === id)
  if (currentIndex < 0) {
    return
  }

  const nextIndex = currentIndex + direction
  if (nextIndex < 0 || nextIndex >= watchlist.length) {
    return
  }

  const reordered = [...watchlist]
  const [moved] = reordered.splice(currentIndex, 1)
  reordered.splice(nextIndex, 0, moved)
  watchlist = reordered
  saveWatchlist()
  renderApp()
}

function getStoryResults(): StoryMovie[] {
  const normalized = storyQuery.trim().toLowerCase()
  if (!normalized) {
    return storyMoviePool
  }

  const matches = storyMoviePool.filter((movie) =>
    `${movie.title} ${movie.description}`.toLowerCase().includes(normalized),
  )

  return matches.length ? matches : storyMoviePool
}

function getYoutubeVideoId(link: string): string | null {
  try {
    const parsedUrl = new URL(link)

    if (parsedUrl.hostname.includes('youtu.be')) {
      const directId = parsedUrl.pathname.replace('/', '')
      return directId || null
    }

    if (parsedUrl.searchParams.has('v')) {
      return parsedUrl.searchParams.get('v')
    }

    const segments = parsedUrl.pathname.split('/').filter(Boolean)
    const shortsIndex = segments.indexOf('shorts')
    if (shortsIndex >= 0 && segments[shortsIndex + 1]) {
      return segments[shortsIndex + 1]
    }

    return null
  } catch {
    return null
  }
}

function buildYoutubeThumbnail(link: string): string {
  const videoId = getYoutubeVideoId(link)
  if (!videoId) {
    return 'https://picsum.photos/seed/youtube-placeholder/640/360'
  }

  return `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`
}

function addYoutubeEntry(title: string, link: string): void {
  const nextEntry: YouTubeEntry = {
    id: `yt-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    title,
    link,
    thumbnail: buildYoutubeThumbnail(link),
  }

  youtubeWatchlist = [nextEntry, ...youtubeWatchlist]
  saveYoutubeWatchlist()
  renderApp()
}

function removeYoutubeEntry(id: string): void {
  youtubeWatchlist = youtubeWatchlist.filter((entry) => entry.id !== id)
  saveYoutubeWatchlist()
  renderApp()
}

function logout(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  navigateTo('/login', true)
}

function renderLandingView(): string {
  return `
    <section class="flex min-h-screen items-center justify-center px-4">
      <div class="w-full max-w-4xl text-center">
        <p class="text-sm uppercase tracking-[0.32em] text-[var(--accent)]">CineList</p>
        <h1 class="mt-4 text-5xl font-bold text-white sm:text-6xl">CineList</h1>
        <p class="mt-4 text-2xl font-medium text-[var(--text-secondary)]">Track, Explore, Discover Movies</p>
        <div class="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button type="button" data-route="/login" class="action-btn rounded-xl bg-[var(--accent)] px-7 py-3 text-base font-semibold text-black">Login</button>
          <button type="button" data-route="/signup" class="action-btn rounded-xl border border-white/20 bg-[var(--panel)] px-7 py-3 text-base font-semibold text-[var(--text-primary)]">Signup</button>
        </div>
      </div>
    </section>
  `
}

function renderHomeView(): string {
  const trendingItems = movieCatalog.map((movie) =>
    renderMovieCard({
      movie,
      isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
    }),
  )

  const upcomingRows = upcomingNews
    .map(
      (item) => `
        <article class="mb-4 w-full rounded-xl bg-[var(--panel)] p-4 shadow-md">
          <div class="flex items-center gap-4">
            <img src="${item.poster}" alt="${escapeHtml(item.title)} poster" class="h-24 w-16 rounded-md object-cover" loading="lazy" />
            <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-lg font-bold text-[var(--text-primary)]">${escapeHtml(item.title)}</p>
                <p class="text-sm text-[var(--text-secondary)]">${escapeHtml(item.releaseDate)}</p>
              </div>
              <a href="${item.trailerLink}" target="_blank" rel="noreferrer" class="action-btn whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-black">Watch Trailer</a>
            </div>
          </div>
        </article>
      `,
    )
    .join('')

  return `
    ${renderHorizontalSection({
      title: 'Trending Movies',
      items: trendingItems,
      emptyMessage: 'No trending movies available.',
    })}

    <section class="mt-10 space-y-4 px-4">
      <h2 class="text-2xl font-bold text-[var(--text-primary)]">News / Upcoming Movies</h2>
      <div class="flex flex-col gap-4">
        ${upcomingRows}
      </div>
    </section>
  `
}

function renderWatchlistView(): string {
  const watchlistCards = watchlist.map((entry) =>
    renderMovieCard({ movie: entry, isInWatchlist: true }),
  )

  return `
    <section class="mt-10 space-y-4 px-4">
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">Watchlist</h1>
      <form id="watchlistQuickAddForm" class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div class="w-full sm:flex-1">
          <label for="watchlistQuickTitle" class="sr-only">Movie name</label>
          <input id="watchlistQuickTitle" name="watchlistQuickTitle" required placeholder="Movie name" class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <button type="submit" class="action-btn rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-black">Add</button>
      </form>
    </section>

    ${renderHorizontalSection({
      title: 'Saved Movies',
      items: watchlistCards,
      emptyMessage: 'No movies added yet',
    })}

    <section class="mt-10 space-y-4 rounded-2xl bg-[var(--panel)]/40 p-4 shadow-lg sm:p-5">
      <h2 class="text-2xl font-bold text-[var(--text-primary)]">Manage Queue</h2>
      <div class="flex flex-col gap-4">
        ${
          watchlist.length
            ? watchlist
                .map((entry, index) =>
                  renderWatchlistItem({
                    entry,
                    isFirst: index === 0,
                    isLast: index === watchlist.length - 1,
                  }),
                )
                .join('')
            : '<div class="rounded-xl border border-dashed border-white/20 px-4 py-12 text-center text-sm text-[var(--text-secondary)]">No movies added yet</div>'
        }
      </div>
    </section>
  `
}

function renderYoutubeView(): string {
  const youtubeCards = youtubeWatchlist.map((entry) =>
    renderYouTubeCard({
      id: entry.id,
      title: entry.title,
      thumbnail: entry.thumbnail,
    }),
  )

  return `
    <section class="mt-10 space-y-4 px-4">
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">YouTube Wishlist</h1>
      <form id="ytForm" class="grid gap-3 md:grid-cols-[1fr_2fr_auto] md:items-end">
        <div class="space-y-2">
          <label for="ytTitle" class="text-sm text-[var(--text-secondary)]">Title</label>
          <input id="ytTitle" name="ytTitle" required placeholder="Video title" class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <div class="space-y-2">
          <label for="ytLink" class="text-sm text-[var(--text-secondary)]">YouTube link</label>
          <input id="ytLink" name="ytLink" required placeholder="https://youtube.com/watch?v=..." class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <button type="submit" class="action-btn rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-black">Add</button>
      </form>
    </section>

    ${renderHorizontalSection({
      title: 'YT List',
      items: youtubeCards,
      emptyMessage: 'No videos saved yet.',
    })}
  `
}

function renderStorySearchView(): string {
  const results = getStoryResults()

  return `
    <section class="mt-10 flex min-h-[34vh] flex-col items-center justify-center rounded-2xl bg-[var(--panel)]/40 p-6 shadow-lg sm:p-8">
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">Story Search</h1>
      <div class="mt-4 w-full max-w-2xl">
        <label for="storyQuery" class="sr-only">Describe movie plot</label>
        <input id="storyQuery" value="${escapeHtml(storyQuery)}" placeholder="Describe movie plot" class="w-full rounded-full border border-white/20 bg-[#111111] px-5 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
      </div>
    </section>

    <section class="mt-10 space-y-4 px-4">
      <h2 class="text-2xl font-bold text-[var(--text-primary)]">Results</h2>
      <div class="flex flex-wrap justify-center gap-6">
        ${results
          .map((movie) =>
            renderMovieCard({
              movie,
              isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
            }),
          )
          .join('')}
      </div>
    </section>
  `
}

function renderAuthPage(title: string, formId: string): string {
  return `
    <section class="relative min-h-screen overflow-hidden">
      <img src="https://picsum.photos/seed/cinema-wall/1920/1080" alt="Cinema background" class="absolute inset-0 h-full w-full object-cover opacity-35 blur-[1.5px]" />
      <div class="absolute inset-0 bg-black/70"></div>
      <div class="relative z-10 flex min-h-screen items-center justify-center px-4">
        <form id="${formId}" class="w-full max-w-[430px] space-y-4 rounded-2xl bg-[var(--panel)]/95 p-8 shadow-lg">
          <h1 class="text-2xl font-bold text-[var(--text-primary)]">${escapeHtml(title)}</h1>
          <div class="space-y-2">
            <label for="${formId}-email" class="text-sm text-[var(--text-secondary)]">Email</label>
            <input id="${formId}-email" type="email" required class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
          </div>
          <div class="space-y-2">
            <label for="${formId}-password" class="text-sm text-[var(--text-secondary)]">Password</label>
            <input id="${formId}-password" type="password" required class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
          </div>
          <button type="submit" class="action-btn w-full rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-black">Submit</button>
        </form>
      </div>
    </section>
  `
}

function renderCurrentView(): string {
  if (currentRoute === '/') {
    return renderLandingView()
  }

  if (currentRoute === '/home') {
    return renderHomeView()
  }

  if (currentRoute === '/watchlist') {
    return renderWatchlistView()
  }

  if (currentRoute === '/yt-list') {
    return renderYoutubeView()
  }

  if (currentRoute === '/story-search') {
    return renderStorySearchView()
  }

  if (currentRoute === '/login') {
    return renderAuthPage('Login', 'loginForm')
  }

  return renderAuthPage('Signup', 'signupForm')
}

function renderApp(): void {
  const guardedRoute = resolveRoute(currentRoute)
  if (guardedRoute !== currentRoute) {
    currentRoute = guardedRoute
    if (window.location.pathname !== guardedRoute) {
      window.history.replaceState({}, '', guardedRoute)
    }
  }

  const showNavbar = isLoggedIn() && isProtectedRoute(currentRoute)

  appRoot.innerHTML = `
    <div class="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      ${showNavbar ? renderNavbar({ activeRoute: currentRoute }) : ''}
      <main class="${showNavbar ? 'mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-12 pt-[132px] sm:px-6' : 'w-full'}">
        ${renderCurrentView()}
      </main>
    </div>
  `
}

function handleClick(event: MouseEvent): void {
  const target = event.target as HTMLElement

  const routeButton = target.closest<HTMLElement>('[data-route]')
  if (routeButton?.dataset.route) {
    navigateTo(normalizeRoute(routeButton.dataset.route))
    return
  }

  const logoutButton = target.closest<HTMLElement>('[data-logout]')
  if (logoutButton) {
    logout()
    return
  }

  const addButton = target.closest<HTMLElement>('[data-add-id]')
  if (addButton?.dataset.addId) {
    const movie = findMovieById(addButton.dataset.addId)
    if (movie) {
      addToWatchlist(movie)
    }
    return
  }

  const removeButton = target.closest<HTMLElement>('[data-remove-id]')
  if (removeButton?.dataset.removeId) {
    removeFromWatchlist(removeButton.dataset.removeId)
    return
  }

  const toggleButton = target.closest<HTMLElement>('[data-toggle-id]')
  if (toggleButton?.dataset.toggleId) {
    toggleWatched(toggleButton.dataset.toggleId)
    return
  }

  const upButton = target.closest<HTMLElement>('[data-up-id]')
  if (upButton?.dataset.upId) {
    moveWatchlistItem(upButton.dataset.upId, -1)
    return
  }

  const downButton = target.closest<HTMLElement>('[data-down-id]')
  if (downButton?.dataset.downId) {
    moveWatchlistItem(downButton.dataset.downId, 1)
    return
  }

  const removeYtButton = target.closest<HTMLElement>('[data-remove-yt-id]')
  if (removeYtButton?.dataset.removeYtId) {
    removeYoutubeEntry(removeYtButton.dataset.removeYtId)
  }
}

function handleInput(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) {
    return
  }

  if (target.id === 'storyQuery') {
    storyQuery = target.value
    renderApp()
  }
}

function handleSubmit(event: SubmitEvent): void {
  const target = event.target
  if (!(target instanceof HTMLFormElement)) {
    return
  }

  event.preventDefault()

  if (target.id === 'watchlistQuickAddForm') {
    const titleInput = target.querySelector<HTMLInputElement>('#watchlistQuickTitle')
    if (!titleInput) {
      return
    }

    const title = titleInput.value.trim()
    if (!title) {
      return
    }

    addToWatchlist(createCustomMovie(title))
    target.reset()
    return
  }

  if (target.id === 'ytForm') {
    const titleInput = target.querySelector<HTMLInputElement>('#ytTitle')
    const linkInput = target.querySelector<HTMLInputElement>('#ytLink')

    if (!titleInput || !linkInput) {
      return
    }

    const title = titleInput.value.trim()
    const link = linkInput.value.trim()
    if (!title || !link) {
      return
    }

    addYoutubeEntry(title, link)
    target.reset()
    return
  }

  if (target.id === 'loginForm' || target.id === 'signupForm') {
    localStorage.setItem(AUTH_STORAGE_KEY, 'true')
    navigateTo('/home', true)
  }
}

appRoot.addEventListener('click', handleClick)
appRoot.addEventListener('input', handleInput)
appRoot.addEventListener('submit', handleSubmit)

window.addEventListener('popstate', () => {
  const nextRoute = resolveRoute(normalizeRoute(window.location.pathname))
  if (window.location.pathname !== nextRoute) {
    window.history.replaceState({}, '', nextRoute)
  }

  currentRoute = nextRoute
  renderApp()
})

renderApp()
