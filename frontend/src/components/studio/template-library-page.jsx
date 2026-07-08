import { useMemo, useState } from 'react'
import {
  Search,
  Play,
  Heart,
  Star,
  Zap,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Youtube,
  Instagram,
  Users,
  GraduationCap,
  Plane,
  Home,
  ShoppingBag,
  Package,
  Sparkles,
  LayoutGrid,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TEMPLATE_CATEGORIES, VIDEO_TEMPLATES } from '@/lib/studio'

const PAGE_SIZE = 6

const ICONS = {
  Sparkles,
  Youtube,
  Instagram,
  Users,
  GraduationCap,
  Plane,
  Home,
  ShoppingBag,
  Package,
}

const SORT_OPTIONS = [
  { value: 'trending', label: 'Trending' },
  { value: 'newest', label: 'Newest' },
  { value: 'az', label: 'A - Z' },
]

const HIGHLIGHTS = [
  {
    icon: Star,
    iconClass: 'bg-fuchsia-500/15 text-fuchsia-400',
    title: 'Ready to use',
    description: 'Choose a template and create your video in minutes',
  },
  {
    icon: Zap,
    iconClass: 'bg-sky-500/15 text-sky-400',
    title: 'Fully customizable',
    description: 'Edit text, images, music and more',
  },
  {
    icon: Heart,
    iconClass: 'bg-rose-500/15 text-rose-400',
    title: 'Save & reuse',
    description: 'Add to favorites and use anytime you want',
  },
]

function SortSelect({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const current = SORT_OPTIONS.find((o) => o.value === value)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-muted-foreground">Sort:</span>
        {current?.label}
        <ChevronDown className="size-4 text-muted-foreground" />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-20 mt-2 min-w-[10rem] overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {SORT_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  onChange(option.value)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                  value === option.value && 'font-medium',
                )}
              >
                {option.label}
                {value === option.value && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function TemplateCard({ template, index, isFavorite, onToggleFavorite, onUsePrompt }) {
  const Icon = ICONS[template.icon] ?? Sparkles

  return (
    <li className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-ring/60">
      <div
        className={cn(
          'relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gradient-to-br',
          template.accent,
        )}
      >
        <span className="absolute left-2 top-2 rounded-md bg-background/70 px-1.5 py-0.5 text-[11px] font-medium text-foreground backdrop-blur">
          {template.duration}
        </span>
        <button
          type="button"
          onClick={() => onToggleFavorite(template.id)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/70 text-foreground backdrop-blur transition-colors hover:bg-background/90"
        >
          <Heart
            className={cn('size-4', isFavorite && 'fill-current text-rose-500')}
          />
        </button>
        <Icon className="size-8 text-white/25" />
        <span className="absolute flex size-12 items-center justify-center rounded-full bg-background/30 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
          <Play className="size-5 translate-x-0.5 fill-current" />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium leading-snug text-foreground">
            {index}. {template.title}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {template.description}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
              {template.category}
            </span>
            <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
              {template.duration}
            </span>
            <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
              {template.aspect}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2">
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Preview
          </button>
          <button
            type="button"
            onClick={() => onUsePrompt(template)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Use Prompt
          </button>
        </div>
      </div>
    </li>
  )
}

function buildPageList(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current])
  if (current - 1 > 1) pages.add(current - 1)
  if (current + 1 < total) pages.add(current + 1)
  const sorted = Array.from(pages).sort((a, b) => a - b)
  const withGaps = []
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) withGaps.push('...')
    withGaps.push(page)
  })
  return withGaps
}

export function TemplateLibraryPage({ onUsePrompt }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('trending')
  const [favorites, setFavorites] = useState(() => new Set())
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let list = VIDEO_TEMPLATES
    if (category !== 'All') list = list.filter((t) => t.category === category)
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      )
    }
    if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'newest') list = [...list].slice().reverse()
    return list
  }, [category, query, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const updateCategory = (next) => {
    setCategory(next)
    setPage(1)
  }

  const updateQuery = (next) => {
    setQuery(next)
    setPage(1)
  }

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <header className="flex flex-col gap-1">
          <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <LayoutGrid className="size-4" />
            Template Library
          </span>
          <h1 className="text-balance text-2xl font-semibold text-foreground sm:text-3xl">
            Start from a ready-made template
          </h1>
          <p className="text-sm text-muted-foreground">
            Pick a template, tweak the prompt, and generate your video in minutes.
          </p>
        </header>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
            />
          </div>
          <SortSelect value={sort} onChange={setSort} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateCategory(cat)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                category === cat
                  ? 'border-transparent bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card/40 p-4 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl',
                    item.iconClass,
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {pageItems.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-16 text-center">
            <LayoutGrid className="size-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              No templates match your search
            </p>
            <p className="text-xs text-muted-foreground">
              Try a different keyword or category.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((template, i) => (
              <TemplateCard
                key={template.id}
                template={template}
                index={(currentPage - 1) * PAGE_SIZE + i + 1}
                isFavorite={favorites.has(template.id)}
                onToggleFavorite={toggleFavorite}
                onUsePrompt={onUsePrompt}
              />
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
            </button>
            {buildPageList(currentPage, totalPages).map((item, i) =>
              item === '...' ? (
                <span
                  key={`gap-${i}`}
                  className="flex size-8 items-center justify-center text-xs text-muted-foreground"
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  aria-current={item === currentPage ? 'page' : undefined}
                  className={cn(
                    'flex size-8 items-center justify-center rounded-lg text-xs font-medium transition-colors',
                    item === currentPage
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {item}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
