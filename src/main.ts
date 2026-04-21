import './style.css'
import { renderHorizontalSection } from './components/HorizontalSection'
import { renderMovieCard } from './components/MovieCard'
import { renderNavbar } from './components/Navbar'
import { renderYouTubeCard } from './components/YouTubeCard'
import { renderWatchlistItem } from './components/WatchlistItem'
import { movieCatalog } from './data/movies'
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
    case '/watchlist':
    case '/add':
    case '/yt-list':
    case '/story-search':
      return trimmedPath
    default:
      return '/'
  }
}

function loadWatchlist(): WatchlistEntry[] {
  const stored = localStorage.getItem(WATCHLIST_STORAGE_KEY)
  if (!stored) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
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
  } catch {
    return []
  }
}

function loadYoutubeWatchlist(): YouTubeEntry[] {
  const stored = localStorage.getItem(YOUTUBE_STORAGE_KEY)
  if (!stored) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter((entry): entry is YouTubeEntry => {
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
  } catch {
    return []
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

function findMovieById(id: string): Movie | undefined {
  return movieCatalog.find((movie) => movie.id === id) ?? storyMoviePool.find((movie) => movie.id === id)
}

function addToWatchlist(movie: Movie, notes = ''): void {
  const alreadyAdded = watchlist.some((entry) => entry.id === movie.id)
  if (alreadyAdded) {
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

function renderHomeView(): string {
  const visibleMovies = filteredItems(movieCatalog)
  const visibleWatchlist = filteredItems(watchlist)
  const visibleYoutubeItems = filteredItems(youtubeWatchlist)

  const trendingCards = visibleMovies
    .map((movie) =>
      renderMovieCard({
        movie,
        isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
      }),
    )
    .join('')

  const watchlistPreviewCards = visibleWatchlist
    .map((entry) => renderMovieCard({ movie: entry, isInWatchlist: true }))
    .join('')

  const youtubePreviewCards = visibleYoutubeItems
    .map((entry) =>
      renderYouTubeCard({
        id: entry.id,
        title: entry.title,
        thumbnail: entry.thumbnail,
      }),
    )
    .join('')

  return `
    <section class="mt-8 space-y-2 px-1 sm:px-2">
      <p class="text-xs uppercase tracking-[0.28em] text-[var(--accent)]">Browse</p>
      <h1 class="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">Discover your next movie night</h1>
    </section>

    ${renderHorizontalSection({
      title: 'Trending Movies',
      cardsMarkup: trendingCards,
      emptyMessage: 'No trending titles match your search.',
    })}

    ${renderHorizontalSection({
      title: 'Watchlist Preview',
      cardsMarkup: watchlistPreviewCards,
      emptyMessage: 'Your watchlist is empty. Add a movie to get started.',
    })}

    ${renderHorizontalSection({
      title: 'YouTube List',
      cardsMarkup: youtubePreviewCards,
      emptyMessage: 'No saved videos yet. Add some on the YT Wishlist page.',
    })}
  `
}

function renderWatchlistView(): string {
  const visibleWatchlist = filteredItems(watchlist)
  const horizontalCards = visibleWatchlist
    .map((entry) => renderMovieCard({ movie: entry, isInWatchlist: true }))
    .join('')

  return `
    <section class="mt-8 flex items-center justify-between px-1 sm:px-2">
      <h1 class="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">Your Watchlist</h1>
      <span class="rounded-full bg-white/10 px-3 py-1 text-xs text-[var(--text-secondary)]">${watchlist.length} saved</span>
    </section>

    ${renderHorizontalSection({
      title: 'Saved Movies',
      cardsMarkup: horizontalCards,
      emptyMessage: 'Watchlist is empty. Add movies from Home or Story Search.',
    })}

    <section class="mt-10 space-y-4 rounded-2xl bg-[var(--panel)]/40 p-4 shadow-md sm:p-5">
      <h2 class="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">Manage Queue</h2>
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
            : '<div class="rounded-xl border border-dashed border-white/20 px-4 py-12 text-center text-sm text-[var(--text-secondary)]">No items yet. Add movies and they will show here instantly.</div>'
        }
      </div>
    </section>
  `
}

function renderAddMovieView(): string {
  return `
    <section class="flex min-h-[58vh] items-center justify-center">
      <form id="addMovieForm" class="w-full max-w-xl space-y-4 rounded-2xl bg-[var(--panel)] p-5 shadow-md sm:p-6">
        <h2 class="text-2xl font-bold text-[var(--text-primary)]">Add Movie</h2>

        <div class="space-y-2">
          <label for="movieTitle" class="text-sm text-[var(--text-secondary)]">Movie name</label>
          <input
            id="movieTitle"
            name="movieTitle"
            required
            placeholder="Enter movie title"
            class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30"
          />
        </div>

        <div class="space-y-2">
          <label for="movieNotes" class="text-sm text-[var(--text-secondary)]">Notes (optional)</label>
          <textarea
            id="movieNotes"
            name="movieNotes"
            rows="4"
            placeholder="Genre, vibe, who recommended it..."
            class="w-full resize-none rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30"
          ></textarea>
        </div>

        <button type="submit" class="action-btn w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black">Add to Watchlist</button>
      </form>
    </section>
  `
}

function renderYoutubeView(): string {
  const visibleYoutubeItems = filteredItems(youtubeWatchlist)
  const youtubeCards = visibleYoutubeItems
    .map((entry) =>
      renderYouTubeCard({
        id: entry.id,
        title: entry.title,
        thumbnail: entry.thumbnail,
      }),
    )
    .join('')

  return `
    <section class="mt-8 px-1 sm:px-2">
      <h1 class="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">YouTube Watchlist</h1>
    </section>

    <section class="mt-8 rounded-2xl bg-[var(--panel)]/40 p-4 shadow-md sm:p-6">
      <form id="ytForm" class="grid gap-4 md:grid-cols-[1fr_2fr_auto] md:items-end">
        <div class="space-y-2">
          <label for="ytTitle" class="text-sm text-[var(--text-secondary)]">Video title</label>
          <input id="ytTitle" name="ytTitle" required placeholder="Enter title" class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <div class="space-y-2">
          <label for="ytLink" class="text-sm text-[var(--text-secondary)]">YouTube link</label>
          <input id="ytLink" name="ytLink" required placeholder="https://youtube.com/watch?v=..." class="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
        </div>
        <button type="submit" class="action-btn h-[46px] rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-black">Add</button>
      </form>
    </section>

    ${renderHorizontalSection({
      title: 'YouTube Watchlist',
      cardsMarkup: youtubeCards,
      emptyMessage: 'Add links above to build your YouTube watchlist.',
    })}
  `
}

function renderStorySearchView(): string {
  const results = getStoryResults()
  const storyCards = results
    .map((movie) =>
      renderMovieCard({
        movie,
        isInWatchlist: watchlist.some((entry) => entry.id === movie.id),
      }),
    )
    .join('')

  return `
    <section class="mt-8 flex min-h-[36vh] flex-col items-center justify-center rounded-2xl bg-[var(--panel)]/40 p-6 shadow-md sm:p-8">
      <h1 class="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">Storyline Search</h1>
      <p class="mt-2 text-sm text-[var(--text-secondary)]">Describe a movie idea and browse matching picks.</p>
      <div class="mt-6 w-full max-w-2xl">
        <label for="storyQuery" class="sr-only">Search by storyline</label>
        <input id="storyQuery" value="${escapeHtml(storyQuery)}" placeholder="Try: space movie with robots" class="w-full rounded-full border border-white/20 bg-[#111111] px-5 py-3 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30" />
      </div>
    </section>

    ${renderHorizontalSection({
      title: 'Story Matches',
      cardsMarkup: storyCards,
      emptyMessage: 'No matches found. Try a broader description.',
    })}
  `
}

function renderCurrentView(): string {
  if (currentRoute === '/watchlist') {
    return renderWatchlistView()
  }

  if (currentRoute === '/add') {
    return renderAddMovieView()
  }

  if (currentRoute === '/yt-list') {
    return renderYoutubeView()
  }

  if (currentRoute === '/story-search') {
    return renderStorySearchView()
  }

  return renderHomeView()
}

function renderApp(): void {
  appRoot.innerHTML = `
    <div class="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      ${renderNavbar({ activeRoute: currentRoute, searchQuery })}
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
    if (route !== currentRoute) {
      navigateTo(route)
    } else {
      renderApp()
    }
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

  if (target.id === 'addMovieForm') {
    const titleInput = target.querySelector<HTMLInputElement>('#movieTitle')
    const notesInput = target.querySelector<HTMLTextAreaElement>('#movieNotes')

    if (!titleInput || !notesInput) {
      return
    }

    const title = titleInput.value.trim()
    const notes = notesInput.value.trim()

    if (!title) {
      return
    }

    const id = `custom-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    const newMovie: Movie = {
      id,
      title,
      rating: 'Unrated',
      poster: `https://picsum.photos/seed/${encodeURIComponent(title.toLowerCase().replaceAll(' ', '-'))}/300/450`,
    }

    addToWatchlist(newMovie, notes)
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
