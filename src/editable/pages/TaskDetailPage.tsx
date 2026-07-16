import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Bookmark, Camera, Download, ExternalLink, FileText, Globe2, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singles = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((key) => asText(content[key])).filter((url) => url && isUrl(url))
  return [...media, ...images, ...singles].filter(Boolean).slice(0, 12)
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) =>
  value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}

const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  return (
    <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]">
      <ArrowLeft className="h-4 w-4" /> Back to {taskConfig?.label || 'posts'}
    </Link>
  )
}

function Kicker({ task, children }: { task: TaskKey; children: ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--editable-cta-bg)]">
      <span>{theme.kicker}</span>
      <span className="h-1 w-1 rounded-full bg-[var(--editable-cta-bg)] opacity-50" />
      <span className="text-[var(--tk-muted)]">{children}</span>
    </div>
  )
}

function BodyContent({ post }: { post: SitePost }) {
  return (
    <div
      className="article-content mt-8 max-w-none text-[1.02rem] leading-8 text-[var(--tk-text)]"
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function SectionCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_55px_rgba(111,78,55,0.08)] ${className}`}>{children}</div>
}

function MetaGrid({ items }: { items: Array<[string, string, typeof MapPin]> }) {
  const visible = items.filter(([, value]) => value)
  if (!visible.length) return null
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {visible.map(([label, value, Icon]) => (
        <div key={label} className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--tk-muted)]"><Icon className="h-4 w-4 text-[var(--editable-cta-bg)]" /> {label}</div>
          <p className="mt-2 break-words text-sm font-medium leading-6 text-[var(--tk-text)]">{value}</p>
        </div>
      ))}
    </div>
  )
}

function ImageGallery({ images, tall = false }: { images: string[]; tall?: boolean }) {
  if (!images.length) return null
  return (
    <div className={`grid gap-4 ${tall ? 'md:grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
      {images.map((image, index) => (
        <div key={`${image}-${index}`} className={`overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] ${tall ? 'min-h-[240px]' : ''}`}>
          <img src={image} alt="" className={`h-full w-full object-cover ${tall ? 'aspect-[4/3]' : 'aspect-[4/3]'}`} />
        </div>
      ))}
    </div>
  )
}

function ContactActions({ website, phone, email, full = false }: { website?: string; phone?: string; email?: string; full?: boolean }) {
  if (!website && !phone && !email) return null
  return (
    <div className={`flex flex-wrap gap-3 ${full ? '' : 'justify-center'}`}>
      {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--editable-cta-bg)] px-5 py-3 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:opacity-90">Website <ExternalLink className="h-4 w-4" /></Link> : null}
      {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-3 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-text)] transition hover:border-[var(--tk-accent)]"><Phone className="h-4 w-4" /> Call</a> : null}
      {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-3 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-text)] transition hover:border-[var(--tk-accent)]"><Mail className="h-4 w-4" /> Email</a> : null}
    </div>
  )
}

function RelatedStrip({ task, related }: { task: TaskKey; related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  return (
    <section className="border-t border-[var(--tk-line)] bg-white">
      <div className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-16 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="editable-display text-3xl font-bold tracking-[-0.04em] text-[var(--tk-text)]">More {(taskConfig?.label || 'posts').toLowerCase()}</h2>
          <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--tk-accent)]">View all <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => <RelatedCard key={item.id || item.slug} task={task} post={item} />)}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  const image = getImages(post)[0]
  return (
    <Link href={href} className="group overflow-hidden rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[0_18px_55px_rgba(111,78,55,0.08)] transition hover:-translate-y-1">
      <div className="aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
        {image ? <img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center"><FileText className="h-7 w-7 text-[var(--tk-muted)]" /></div>}
      </div>
      <div className="p-5">
        <h3 className="line-clamp-2 text-lg font-bold leading-tight tracking-[-0.03em] text-[var(--tk-text)]">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-7 text-[var(--tk-muted)]">{stripHtml(summaryText(post))}</p>
      </div>
    </Link>
  )
}

function ArticleDetail({ post, related, comments }: { post: SitePost; related: SitePost[]; comments: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = getImages(post)
  return (
    <>
      <article className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="article" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="relative overflow-hidden rounded-[2rem] bg-[var(--tk-dark-bg)]">
            <img src={images[0] || '/placeholder.svg?height=900&width=1200'} alt={post.title} className="h-full min-h-[320px] w-full object-cover" />
          </div>
          <div className="flex items-center">
            <div>
              <Kicker task="article">{categoryOf(post, 'Article')}</Kicker>
              <h1 className="editable-display mt-5 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.05em] text-[var(--tk-text)] sm:text-5xl lg:text-[3.8rem]">{post.title}</h1>
              {leadText(post) ? <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            </div>
          </div>
        </div>
        <SectionCard className="mt-10 p-8 sm:p-10">
          <BodyContent post={post} />
        </SectionCard>
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const mapSrc = mapSrcFor(post)
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="listing" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <SectionCard className="overflow-hidden">
              <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
                <div className="relative min-h-[280px] overflow-hidden bg-[var(--tk-raised)]">
                  <img src={images[0] || '/placeholder.svg?height=900&width=1200'} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <div className="p-8 sm:p-10">
                  <Kicker task="listing">Business listing</Kicker>
                  <h1 className="editable-display mt-4 text-4xl font-bold tracking-[-0.05em] text-[var(--tk-text)] sm:text-5xl">{post.title}</h1>
                  {leadText(post) ? <p className="mt-5 text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
                  <MetaGrid items={[['Location', address, MapPin], ['Phone', phone, Phone], ['Email', email, Mail], ['Website', website, Globe2]]} />
                </div>
              </div>
            </SectionCard>
            <SectionCard className="p-8 sm:p-10">
              <BodyContent post={post} />
            </SectionCard>
            <ImageGallery images={images.slice(1, 5)} />
          </div>
          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {mapSrc ? (
              <SectionCard className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-[var(--tk-line)] p-4 text-sm font-bold"><MapPin className="h-4 w-4 text-[var(--editable-cta-bg)]" /> {address || post.title}</div>
                <iframe src={mapSrc} title="Map" loading="lazy" className="h-72 w-full border-0" />
              </SectionCard>
            ) : null}
            <SectionCard className="p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Quick actions</p>
              <div className="mt-4">
                <ContactActions website={website} phone={phone} email={email} full />
              </div>
            </SectionCard>
          </div>
        </div>
      </section>
      <RelatedStrip task="listing" related={related} />
    </>
  )
}

function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="classified" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
          <SectionCard className="p-8 lg:sticky lg:top-24 lg:self-start">
            <Kicker task="classified">Classified</Kicker>
            <h1 className="editable-display mt-4 text-3xl font-bold tracking-[-0.04em]">{post.title}</h1>
            <p className="mt-6 text-4xl font-bold tracking-[-0.05em] text-[var(--editable-cta-bg)]">{price || 'Open offer'}</p>
            <div className="mt-6 grid gap-3">
              {condition ? <InfoTag label="Condition" value={condition} /> : null}
              {location ? <InfoTag label="Location" value={location} /> : null}
            </div>
            <div className="mt-6">
              <ContactActions website={website} phone={phone} email={email} full />
            </div>
          </SectionCard>
          <div className="space-y-8">
            <ImageGallery images={images.length ? images.slice(0, 4) : ['/placeholder.svg?height=900&width=1200']} tall />
            <SectionCard className="p-8 sm:p-10">
              <BodyContent post={post} />
            </SectionCard>
          </div>
        </div>
      </section>
      <RelatedStrip task="classified" related={related} />
    </>
  )
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="image" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4 md:grid-cols-2">
            {gallery.map((image, index) => (
              <div key={`${image}-${index}`} className={`overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] ${index === 0 ? 'md:col-span-2' : ''}`}>
                <img src={image} alt="" className={`w-full object-cover ${index === 0 ? 'aspect-[16/10]' : 'aspect-[4/5]'}`} />
              </div>
            ))}
          </div>
          <SectionCard className="p-8 lg:sticky lg:top-24 lg:self-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--tk-muted)]"><Camera className="h-3.5 w-3.5 text-[var(--editable-cta-bg)]" /> Image story</div>
            <h1 className="editable-display mt-6 text-4xl font-bold leading-[1.03] tracking-[-0.05em]">{post.title}</h1>
            {leadText(post) ? <p className="mt-5 text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <BodyContent post={post} />
          </SectionCard>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
        <BackLink task="sbm" />
        <SectionCard className="mt-8 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--editable-cta-bg)]"><Bookmark className="h-7 w-7" /></div>
          <div className="mt-6"><Kicker task="sbm">Saved resource</Kicker></div>
          <h1 className="editable-display mt-4 text-4xl font-bold leading-[1.03] tracking-[-0.05em] sm:text-5xl">{post.title}</h1>
          {leadText(post) ? <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
          {website ? <div className="mt-8"><ContactActions website={website} /></div> : null}
          <div className="mt-8 text-left">
            <BodyContent post={post} />
          </div>
        </SectionCard>
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="pdf" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <SectionCard className="p-8 sm:p-10">
              <div className="flex items-center gap-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--editable-cta-bg)]"><FileText className="h-9 w-9" /></div>
                <div>
                  <Kicker task="pdf">{categoryOf(post, 'Document')}</Kicker>
                  <h1 className="editable-display mt-3 text-4xl font-bold tracking-[-0.05em]">{post.title}</h1>
                </div>
              </div>
              <BodyContent post={post} />
            </SectionCard>
            {fileUrl ? (
              <SectionCard className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                  <span className="text-sm font-bold uppercase tracking-[0.08em]">Document preview</span>
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--editable-cta-bg)] px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-white transition hover:opacity-90">Download <Download className="h-4 w-4" /></Link>
                </div>
                <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[72vh] w-full bg-[var(--tk-raised)]" />
              </SectionCard>
            ) : null}
          </div>
          <SectionCard className="p-6 lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Document actions</p>
            <p className="mt-3 text-sm leading-7 text-[var(--tk-muted)]">Open or download the full document in a new tab when a file is available.</p>
            {fileUrl ? <div className="mt-5"><ContactActions website={fileUrl} full /></div> : null}
          </SectionCard>
        </div>
      </section>
      <RelatedStrip task="pdf" related={related} />
    </>
  )
}

function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-6 py-14 sm:py-20 lg:px-8">
        <BackLink task="profile" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
          <SectionCard className="p-8 text-center lg:sticky lg:top-24 lg:self-start">
            <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-[var(--tk-raised)]">
              {images[0] ? <img src={images[0]} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-14 w-14 text-[var(--tk-muted)]" />}
            </div>
            <h1 className="editable-display mt-6 text-3xl font-bold tracking-[-0.04em]">{post.title}</h1>
            {role ? <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--editable-cta-bg)]">{role}</p> : null}
            <div className="mt-6">
              <ContactActions website={website} email={email} />
            </div>
          </SectionCard>
          <div className="space-y-8">
            <SectionCard className="p-8 sm:p-10">
              <Kicker task="profile">Profile</Kicker>
              <BodyContent post={post} />
            </SectionCard>
            <ImageGallery images={images.slice(1, 5)} />
          </div>
        </div>
      </section>
      <RelatedStrip task="profile" related={related} />
    </>
  )
}

function InfoTag({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] px-4 py-3 text-sm">
      <span className="font-bold uppercase tracking-[0.12em] text-[var(--tk-muted)]">{label}</span>
      <span className="font-semibold text-[var(--tk-text)]">{value}</span>
    </div>
  )
}
