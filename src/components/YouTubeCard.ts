import { escapeHtml } from '../utils'

interface YouTubeCardProps {
  id: string
  title: string
  thumbnail: string
}

export function renderYouTubeCard({ id, title, thumbnail }: YouTubeCardProps): string {
  return `
    <article class="h-[350px] w-[210px] flex-shrink-0 overflow-hidden rounded-xl bg-[var(--panel)] shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-[0_20px_34px_rgba(245,197,24,0.28)]">
      <div class="h-[80%] w-full overflow-hidden">
        <img src="${thumbnail}" alt="${escapeHtml(title)} thumbnail" class="h-full w-full object-cover" loading="lazy" />
      </div>
      <div class="flex h-[20%] items-center justify-between gap-2 p-3">
          <p class="max-h-11 overflow-hidden text-lg font-semibold leading-5 text-[var(--text-primary)]" title="${escapeHtml(title)}">${escapeHtml(title)}</p>
        <button type="button" data-remove-yt-id="${id}" class="action-btn rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-black">Remove</button>
      </div>
    </article>
  `
}
