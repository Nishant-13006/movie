export type AppRoute =
  | '/'
  | '/home'
  | '/watchlist'
  | '/yt-list'
  | '/story-search'
  | '/login'
  | '/signup'

export interface Movie {
  id: string
  title: string
  rating: string
  poster: string
}

export interface WatchlistEntry extends Movie {
  watched: boolean
  notes?: string
}

export interface YouTubeEntry {
  id: string
  title: string
  link: string
  thumbnail: string
}

export interface StoryMovie extends Movie {
  description: string
}

export interface UpcomingMovie {
  id: string
  title: string
  poster: string
  releaseDate: string
  trailerLink: string
}
