import './style.css'
import { renderHorizontalSection } from './components/HorizontalSection'
import { renderMovieCard } from './components/MovieCard'
import { renderNavbar } from './components/Navbar'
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

const WATCHLIST_STORAGE_KEY = 'cinelist-watchlist-v1'
const YOUTUBE_STORAGE_KEY = 'cinelist-youtube-watchlist-v1'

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

let currentRoute: AppRoute = normalizeRoute(window.location.pathname)
let searchQuery = ''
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
    return defaultYoutubeWishlist
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return defaultYoutubeWishlist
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

    return entries.length ? entries : defaultYoutubeWishlist
  } catch {
    return defaultYoutubeWishlist
  }
}

function saveWatchlist(): void {
  localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist))
}

function saveYoutubeWatchlist(): void {
  localStorage.setItem(YOUTUBE_STORAGE_KEY, JSON.stringify(youtubeWatchlist))
}

function navigateTo(route: AppRoute): void {
  if (route !== currentRoute || window.location.pathname !== route) {
    window.history.pushState({}, '', route)
    currentRoute = route
  }

  renderApp()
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

function addToWatchlist(movie: Movie, notes = ''): void {
  const normalizedTitle = movie.title.toLowerCase().trim()
  const exists = watchlist.some((entry) => entry.title.toLowerCase().trim() === normalizedTitle)

  if (exists) {
    navigateTo('/watchlist')
    return
  }

  watchlist = [...watchlist, { ...movie, watched: false, notes }]
  saveWatchlist()
  navigateTo('/watchlist')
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

  const next = [...watchlist]
  const [moved] = next.splice(currentIndex, 1)
  next.splice(nextIndex, 0, moved)
  watchlist = next
  saveWatchlist()
  renderApp()
}

function filteredItems<T extends { title: string }>(items: T[]): T[] {
  const normalized = searchQuery.trim().toLowerCase()
  if (!normalized) {
    return items
  }

  return items.filter((item) => item.title.toLowerCase().includes(normalized))
}

function getStoryResults(): StoryMovie[] {
  const normalized = storyQuery.trim().toLowerCase()
  if (!normalized) {
    return storyMoviePool
  }

  return storyMoviePool.filter((movie) =>
    `${movie.title} ${movie.description}`.toLowerCase().includes(normalized),
  )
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

function renderLandingView(): string {
  return `
    <section class="mt-12 flex min-h-[65vh] items-center justify-center px-4">
      <div class="w-full max-w-3xl rounded-2xl bg-[var(--panel)]/45 p-8 text-center shadow-lg sm:p-12">
        <p class="text-sm uppercase tracking-[0.3em] text-[var(--accent)]">CineList</p>
        <h1 class="mt-4 text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">Track Movies Like IMDb Pros</h1>
        <p class="mt-4 text-lg text-[var(--text-secondary)]">Discover trending films, build your watchlist, and keep your trailer queue in one sleek place.</p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button type="button" data-route="/login" class="action-btn rounded-xl bg-[var(--accent)] px-6 py-3 text-base font-semibold text-black">Login</button>
          <button type="button" data-route="/signup" class="action-btn rounded-xl border border-white/20 bg-[var(--panel)] px-6 py-3 text-base font-semibold text-[var(--text-primary)]">Signup</button>
        </div>
      </div>
    </section>
  `
}

function renderHomeView(): string {
  const visibleMovies = filteredItems(movieCatalog)
  const visibleUpcoming = filteredItems(upcomingNews)

  const trendingItems = visibleMovies.map((movie) =>
    renderMovieCard({
      movie,
      isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
    }),
  )

  const upcomingRows = visibleUpcoming
    .map(
      (item) => `
        <article class="w-full rounded-xl bg-[var(--panel)] p-3 shadow-lg">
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
    <section class="mt-8 px-4">
      <h1 class="text-3xl font-bold text-[var(--text-primary)]">Home</h1>
    </section>

    ${renderHorizontalSection({
      title: 'Trending Movies',
      items: trendingItems,
      emptyMessage: 'No trending titles match your search.',
    })}

    <section class="mt-10 space-y-4 px-4">
      <h2 class="text-2xl font-bold text-[var(--text-primary)]">News / Upcoming Movies</h2>
      <div class="flex flex-col gap-4">
        ${upcomingRows || '<p class="text-sm text-[var(--text-secondary)]">No upcoming titles match your search.</p>'}
      </div>
    </section>
  `
}

function renderWatchlistView(): string {
  const visibleWatchlist = filteredItems(watchlist)
  const watchlistCards = visibleWatchlist.map((entry) =>
    renderMovieCard({ movie: entry, isInWatchlist: true }),
  )

  return `
    <section class="mt-8 space-y-4 px-4">
      <h1 class="text-3xl font-bold text-[var(--text-primary)]">Watchlist</h1>
      <form id="watchlistQuickAddForm" class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div class="w-full sm:flex-1">
          <label for="watchlistQuickTitle" class="sr-only">Movie name</label>
          <input id="watchlistQuickTitle" name="watchlistQuickTitle" required placeholder="Type movie name" class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <button type="submit" class="action-btn rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-black">Add</button>
      </form>
    </section>

    ${renderHorizontalSection({
      title: 'Saved Movies',
      items: watchlistCards,
      emptyMessage: 'Your watchlist is empty.',
    })}

    <section class="mt-10 space-y-4 rounded-2xl bg-[var(--panel)]/40 p-4 shadow-lg sm:p-5">
      <h2 class="text-2xl font-bold text-[var(--text-primary)]">Manage Queue</h2>
      <div class="flex flex-col gap-4">
        ${
          visibleWatchlist.length
            ? visibleWatchlist
                .map((entry) => {
                  const index = watchlist.findIndex((item) => item.id === entry.id)
                  return renderWatchlistItem({
                    entry,
                    isFirst: index === 0,
                    isLast: index === watchlist.length - 1,
                  })
                })
                .join('')
            : '<div class="rounded-xl border border-dashed border-white/20 px-4 py-12 text-center text-sm text-[var(--text-secondary)]">No items in watchlist.</div>'
        }
      </div>
    </section>
  `
}

function renderYoutubeView(): string {
  const visibleYoutubeItems = filteredItems(youtubeWatchlist)
  const youtubeCards = visibleYoutubeItems.map((entry) =>
    renderYouTubeCard({
      id: entry.id,
      title: entry.title,
      thumbnail: entry.thumbnail,
    }),
  )

  return `
    <section class="mt-8 space-y-4 px-4">
      <h1 class="text-3xl font-bold text-[var(--text-primary)]">YouTube Watchlist</h1>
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
      title: 'YouTube Wishlist',
      items: youtubeCards,
      emptyMessage: 'No saved videos.',
    })}
  `
}

function renderStorySearchView(): string {
  const results = getStoryResults()
  const storyCards = results.map((movie) =>
    renderMovieCard({
      movie,
      isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
    }),
  )

  return `
    <section class="mt-8 flex min-h-[36vh] flex-col items-center justify-center rounded-2xl bg-[var(--panel)]/40 p-6 shadow-lg sm:p-8">
      <h1 class="text-3xl font-bold text-[var(--text-primary)]">Story Search</h1>
      <p class="mt-2 text-base text-[var(--text-secondary)]">Describe a movie and get matching dummy results.</p>
      <div class="mt-6 w-full max-w-2xl">
        <label for="storyQuery" class="sr-only">Search by storyline</label>
        <input id="storyQuery" value="${escapeHtml(storyQuery)}" placeholder="Try: space movie with robots" class="w-full rounded-full border border-white/20 bg-[#111111] px-5 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
      </div>
    </section>

    ${renderHorizontalSection({
      title: 'Story Matches',
      items: storyCards,
      emptyMessage: 'No matches found. Try another description.',
    })}
  `
}

function renderAuthPage(title: string, subtitle: string, formId: string, buttonText: string): string {
  return `
    <section class="mt-12 flex min-h-[65vh] items-center justify-center px-4">
      <form id="${formId}" class="w-full max-w-md space-y-4 rounded-2xl bg-[var(--panel)] p-6 shadow-lg sm:p-7">
        <h1 class="text-3xl font-bold text-[var(--text-primary)]">${escapeHtml(title)}</h1>
        <p class="text-base text-[var(--text-secondary)]">${escapeHtml(subtitle)}</p>
        <div class="space-y-2">
          <label for="${formId}-email" class="text-sm text-[var(--text-secondary)]">Email</label>
          <input id="${formId}-email" type="email" required class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <div class="space-y-2">
          <label for="${formId}-password" class="text-sm text-[var(--text-secondary)]">Password</label>
          <input id="${formId}-password" type="password" required class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-base text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <button type="submit" class="action-btn w-full rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-black">${escapeHtml(buttonText)}</button>
      </form>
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
    return renderAuthPage('Login', 'Sign in to continue your watch journey.', 'loginForm', 'Submit')
  }

  return renderAuthPage('Signup', 'Create an account to save your lists.', 'signupForm', 'Submit')
}

function renderApp(): void {
  const showSearch = currentRoute !== '/' && currentRoute !== '/login' && currentRoute !== '/signup'

  appRoot.innerHTML = `
    <div class="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      ${renderNavbar({ activeRoute: currentRoute, searchQuery, showSearch })}
      <main class="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-12 pt-[172px] sm:gap-6 sm:px-6 sm:pb-14 sm:pt-[136px]">
        ${renderCurrentView()}
      </main>
    </div>
  `
}

function handleClick(event: MouseEvent): void {
  const target = event.target as HTMLElement

  const routeButton = target.closest<HTMLElement>('[data-route]')
  if (routeButton?.dataset.route) {
    const route = normalizeRoute(routeButton.dataset.route)
    navigateTo(route)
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

  if (target.id === 'movieSearch') {
    searchQuery = target.value
    renderApp()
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
    navigateTo('/home')
  }
}

appRoot.addEventListener('click', handleClick)
appRoot.addEventListener('input', handleInput)
appRoot.addEventListener('submit', handleSubmit)

window.addEventListener('popstate', () => {
  currentRoute = normalizeRoute(window.location.pathname)
  renderApp()
})

renderApp()
