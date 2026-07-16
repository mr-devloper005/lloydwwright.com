import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ChevronDown, Download, FileText, Globe, MapPin, Phone, Search, UserRound } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo) || asText(content.avatar)
  return [...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])].filter(Boolean).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const getSummary = (post: SitePost) => {
  const content = getContent(post)
  return stripHtml(post.summary || asText(content.description) || asText(content.excerpt) || asText(content.body))
}
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const gridByTask: Record<TaskKey, string> = {
  article: 'grid gap-6 xl:grid-cols-12',
  listing: 'grid gap-5 xl:grid-cols-2',
  classified: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  image: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  sbm: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-5 md:grid-cols-2 xl:grid-cols-4',
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const label = taskConfig?.label || task
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category
  const lead = posts[0]

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        <header className="relative overflow-hidden border-b border-[var(--tk-line)] bg-white">
          <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_top,rgba(236,177,118,0.18),transparent_42%)]" />
          <div className="mx-auto max-w-[var(--editable-container)] px-6 py-16 sm:py-20 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
              <div>
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.34em] text-[var(--tk-accent)]">
                  <span>{theme.kicker}</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--tk-accent)] opacity-50" />
                  <span className="text-[var(--tk-muted)]">{label}</span>
                </div>
                <h1 className="editable-display mt-5 max-w-4xl text-balance text-[2.8rem] font-bold leading-[0.98] tracking-[-0.05em] text-[var(--tk-text)] sm:text-6xl">
                  {voice?.headline || `Browse ${label}`}
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{voice?.description || theme.note}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {(voice?.chips?.length ? voice.chips : ['Featured', 'Latest', 'Curated']).slice(0, 4).map((chip) => (
                    <span key={chip} className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--tk-muted)]">{chip}</span>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[0_22px_60px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col gap-4 border-b border-[var(--tk-line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--tk-accent)]">Collection status</p>
                    <p className="mt-2 text-sm text-[var(--tk-muted)]"><span className="font-semibold text-[var(--tk-text)]">{posts.length}</span> posts visible</p>
                  </div>
                  <p className="text-sm text-[var(--tk-muted)]">{categoryLabel}</p>
                </div>
                <form action={basePath} className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <select
                      name="category"
                      defaultValue={category}
                      className="h-12 w-full appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-bg)] pl-4 pr-10 text-sm font-medium text-[var(--tk-text)] outline-none transition focus:border-[var(--tk-accent)]"
                      aria-label={voice?.filterLabel || 'Filter category'}
                    >
                      <option value="all">All categories</option>
                      {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
                  </div>
                  <button className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--editable-cta-bg)] px-6 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:opacity-90">Apply</button>
                </form>
              </div>
            </div>
          </div>
        </header>

        {lead ? (
          <section className="mx-auto max-w-[var(--editable-container)] px-6 pt-12 lg:px-8">
            <Link href={`${basePath}/${lead.slug}` || buildPostUrl(task, lead.slug)} className="group grid overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_22px_60px_rgba(15,23,42,0.08)] lg:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[280px] overflow-hidden bg-[var(--tk-raised)]">
                <img src={getImage(lead)} alt={lead.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">{getCategory(lead, label)}</p>
                <h2 className="editable-display mt-4 text-3xl font-bold leading-[1.04] tracking-[-0.05em] text-[var(--tk-text)] sm:text-4xl">{lead.title}</h2>
                <p className="mt-5 line-clamp-4 text-base leading-8 text-[var(--tk-muted)]">{getSummary(lead) || `Explore this ${label.toLowerCase()} detail.`}</p>
                <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-accent)]">Open feature <ArrowRight className="h-4 w-4" /></span>
              </div>
            </Link>
          </section>
        ) : null}

        <section className="mx-auto max-w-[var(--editable-container)] px-6 py-12 sm:py-16 lg:px-8">
          {posts.length ? (
            <div className={gridByTask[task]}>
              {posts.map((post, index) => <ArchivePostCard key={post.id || post.slug} post={post} task={task} basePath={basePath} index={index} />)}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-[2rem] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-8 py-16 text-center">
              <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
              <h2 className="editable-display mt-5 text-2xl font-bold tracking-[-0.03em]">Nothing here yet</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--tk-muted)]">Try another category, or check back after new {label.toLowerCase()} are published.</p>
            </div>
          )}

          {posts.length ? (
            <nav className="mt-14 flex flex-wrap items-center justify-center gap-3 text-sm">
              {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-3 font-bold uppercase tracking-[0.08em] transition hover:border-[var(--tk-accent)]">Previous</Link> : null}
              <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-3 font-bold uppercase tracking-[0.08em] text-[var(--tk-muted)]">Page {page} of {pagination.totalPages || 1}</span>
              {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} className="rounded-full bg-[var(--editable-cta-bg)] px-5 py-3 font-bold uppercase tracking-[0.08em] text-white transition hover:opacity-90">Next</Link> : null}
            </nav>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const variant = index % 3
  if (variant === 0) {
    return (
      <Link href={href} className="group xl:col-span-7 overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_55px_rgba(111,78,55,0.08)]">
        <div className="grid md:grid-cols-[1fr_0.92fr]">
          <div className="relative min-h-[260px] overflow-hidden">
            <img src={image} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          </div>
          <div className="p-7 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">{getCategory(post, 'Article')}</p>
            <h2 className="editable-display mt-4 text-3xl font-bold leading-[1.05] tracking-[-0.04em]">{post.title}</h2>
            <p className="mt-4 line-clamp-4 text-base leading-8 text-[var(--tk-muted)]">{getSummary(post) || 'Open this article to continue reading.'}</p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-accent)]">Read article <ArrowUpRight className="h-4 w-4" /></span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 1) {
    return (
      <Link href={href} className="group xl:col-span-5 overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_55px_rgba(111,78,55,0.08)]">
        <div className="aspect-[4/3] overflow-hidden bg-[var(--tk-raised)]">
          <img src={image} alt={post.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        </div>
        <div className="p-7">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">No. {String(index + 1).padStart(2, '0')}</p>
          <h2 className="editable-display mt-3 text-2xl font-bold leading-tight tracking-[-0.04em]">{post.title}</h2>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
        </div>
      </Link>
    )
  }

  return (
    <Link href={href} className="group xl:col-span-12 flex gap-4 overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-4 shadow-[0_18px_55px_rgba(111,78,55,0.08)] sm:items-center sm:p-5">
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[1.25rem] bg-[var(--tk-raised)] sm:h-32 sm:w-40">
        <img src={image} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">{getCategory(post, 'Article')}</p>
        <h2 className="mt-2 line-clamp-2 text-2xl font-bold leading-tight tracking-[-0.04em] text-[var(--tk-text)]">{post.title}</h2>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className="group flex items-center gap-5 rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-5 shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1.25rem] bg-[var(--tk-raised)]">
        {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <BriefcaseBusiness className="h-8 w-8 text-[var(--tk-muted)]" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">{getCategory(post, 'Listing')}</p>
        <h2 className="mt-2 truncate text-2xl font-bold tracking-[-0.04em] text-[var(--tk-text)]">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[var(--tk-muted)]">
          {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--editable-cta-bg)]" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[var(--editable-cta-bg)]" /> {phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--editable-cta-bg)]" /> Website</span> : null}
        </div>
      </div>
      <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--tk-muted)] transition group-hover:text-[var(--tk-accent)]" />
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className="group flex flex-col rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="flex items-start justify-between gap-4">
        <span className="text-3xl font-bold tracking-[-0.04em] text-[var(--editable-cta-bg)]">{price || 'Open offer'}</span>
        {condition ? <span className="rounded-full bg-[var(--tk-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--tk-accent)]">{condition}</span> : null}
      </div>
      <h2 className="mt-5 text-2xl font-bold leading-tight tracking-[-0.04em] text-[var(--tk-text)]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-4 text-xs font-medium text-[var(--tk-muted)]">
        <span>{location || 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--tk-accent)]" />
      </div>
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={getImage(post)} alt={post.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_38%,rgba(16,39,51,0.85))]" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{getCategory(post, 'Image')}</p>
          <h2 className="mt-2 line-clamp-2 text-xl font-bold leading-tight tracking-[-0.03em] text-white">{post.title}</h2>
        </div>
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className="group flex gap-4 rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--editable-cta-bg)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Saved {String(index + 1).padStart(2, '0')}</span>
        <h2 className="mt-2 text-xl font-bold leading-tight tracking-[-0.03em] text-[var(--tk-text)]">{post.title}</h2>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
        {website ? <p className="mt-3 truncate text-xs font-bold uppercase tracking-[0.12em] text-[var(--editable-cta-bg)]">{website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p> : null}
      </div>
    </Link>
  )
}

function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  return (
    <Link href={href} className="group flex flex-col rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--editable-cta-bg)]"><FileText className="h-6 w-6" /></div>
        <span className="rounded-full border border-[var(--tk-line)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--tk-muted)]">{getCategory(post, 'Document')}</span>
      </div>
      <h2 className="mt-6 text-2xl font-bold leading-tight tracking-[-0.04em] text-[var(--tk-text)]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-accent)]">Open document <Download className="h-4 w-4" /></span>
    </Link>
  )
}

function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  return (
    <Link href={href} className="group flex flex-col items-center rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7 text-center shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[var(--tk-raised)]">
        {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-[var(--tk-muted)]" />}
      </div>
      <h2 className="mt-5 text-lg font-bold tracking-[-0.03em] text-[var(--tk-text)]">{post.title}</h2>
      {role ? <p className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--editable-cta-bg)]">{role}</p> : null}
      <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
    </Link>
  )
}
