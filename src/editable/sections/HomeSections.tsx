import Link from 'next/link'
import {
  ArrowRight, Bookmark, BriefcaseBusiness, ChevronRight, FileText, Globe2, HeartHandshake, Image as ImageIcon,
  Layers3, ShieldCheck, Sparkles, UserRound,
} from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import {
  ArticleListCard,
  CompactIndexCard,
  EditorialFeatureCard,
  RailPostCard,
  getEditableCategory,
  getEditableExcerpt,
  getEditablePostImage,
  postHref,
} from '@/editable/cards/PostCards'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8'

const featureIcons = [Sparkles, Layers3, ShieldCheck, HeartHandshake] as const
const taskIcons: Record<TaskKey, typeof FileText> = {
  article: FileText,
  listing: BriefcaseBusiness,
  classified: Globe2,
  image: ImageIcon,
  sbm: Bookmark,
  pdf: FileText,
  profile: UserRound,
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const next: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    next.push(post)
  }
  return next
}

function mergedPosts(posts: SitePost[], timeSections: HomeTimeSection[]) {
  return dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
}

function taskLabel(task: TaskKey) {
  return SITE_CONFIG.tasks.find((item) => item.key === task)?.label || task
}

function safePosts(posts: SitePost[], fallbackTo: SitePost[]) {
  return posts.length ? posts : fallbackTo
}

function sectionTitle(key: string) {
  if (key === 'spotlight') return 'Fresh in focus'
  if (key === 'browse') return 'Selected discoveries'
  if (key === 'index') return 'From the archive'
  return 'More to explore'
}

export function EditableHomeHero({ primaryTask, primaryRoute: _primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = mergedPosts(posts, timeSections)
  const heroPost = pool[0]
  const heroImage = getEditablePostImage(heroPost)
  const monitorPost = pool[1] || heroPost

  return (
    <section className="border-b border-[var(--editable-border)] bg-white">
      <div className={`grid items-stretch overflow-hidden lg:grid-cols-[1fr_1fr] ${container}`}>
        <div className="relative min-h-[340px] bg-black sm:min-h-[460px]">
          <img src={heroImage} alt={heroPost?.title || SITE_CONFIG.name} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.2),rgba(0,0,0,0.05))]" />
        </div>
        <div className="relative flex min-h-[340px] items-center overflow-hidden bg-[var(--slot4-dark-bg)] px-8 py-14 text-white sm:px-12 lg:px-16">
          <div className="absolute inset-0 opacity-[0.08]">
            <div className="absolute -right-12 bottom-0 text-[18rem] font-black leading-none tracking-[-0.18em] text-white">W</div>
          </div>
          <div className="relative z-10 max-w-xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[#22c7d5]">{pagesContent.home.hero.badge}</p>
            <h1 className="editable-display mt-6 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.06em] sm:text-5xl lg:text-[4rem]">
              {pagesContent.home.hero.title.join(' ')}
            </h1>
            <p className="mt-6 text-lg leading-8 text-white/84">{pagesContent.home.hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={pagesContent.home.hero.primaryCta.href} className="inline-flex items-center rounded-full bg-[#f39b15] px-8 py-4 text-sm font-extrabold uppercase tracking-[0.08em] text-white transition hover:brightness-95">
                {pagesContent.home.hero.primaryCta.label}
              </Link>
              <Link href={pagesContent.home.hero.secondaryCta.href} className="inline-flex items-center rounded-full border border-white/15 px-8 py-4 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-white/8">
                {pagesContent.home.hero.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className={`${container} py-16 sm:py-24`}>
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[var(--editable-cta-bg)]">{pagesContent.home.hero.badge}</p>
            <h2 className="editable-display mt-5 text-balance text-4xl font-bold leading-[1.04] tracking-[-0.05em] sm:text-5xl">
              {pagesContent.home.intro.title}
            </h2>
            <div className="mt-6 space-y-5 text-lg leading-8 text-[var(--slot4-muted-text)]">
              {pagesContent.home.intro.paragraphs.slice(0, 2).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={pagesContent.home.intro.primaryLink.href} className="inline-flex items-center rounded-full bg-[var(--editable-cta-bg)] px-8 py-4 text-sm font-extrabold uppercase tracking-[0.08em] text-white transition hover:brightness-95">
                {pagesContent.home.intro.primaryLink.label}
              </Link>
              <Link href={pagesContent.home.intro.secondaryLink.href} className="inline-flex items-center rounded-full border border-[var(--editable-border)] px-8 py-4 text-sm font-bold uppercase tracking-[0.08em] text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)]">
                {pagesContent.home.intro.secondaryLink.label}
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative mx-auto max-w-[760px] rounded-[2rem] bg-[linear-gradient(180deg,#0f2632,#0d1f29)] p-4 shadow-[0_30px_90px_rgba(16,39,51,0.22)]">
              <div className="rounded-[1.5rem] border border-white/10 bg-black p-3">
                <img src={getEditablePostImage(monitorPost)} alt={monitorPost?.title || SITE_CONFIG.name} className="aspect-[16/10] w-full rounded-[1rem] object-cover" />
              </div>
            </div>
            <div className="absolute -bottom-6 right-2 rounded-full bg-[var(--slot4-dark-bg)] p-6 shadow-[0_18px_60px_rgba(16,39,51,0.28)] sm:right-6">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(14,165,183,0.22),rgba(255,255,255,0.02))] text-center">
                <div>
                  <div className="mx-auto h-10 w-4 bg-[linear-gradient(180deg,#1ec6d4,#ffffff)]" />
                  <p className="mt-3 text-lg font-bold text-[#22c7d5]">{taskLabel(primaryTask)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function EditableStoryRail({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = mergedPosts(posts, timeSections)
  const categories = SITE_CONFIG.tasks.filter((task) => task.enabled).slice(0, 6)
  const featured = pool[0]
  const compact = safePosts(pool.slice(1, 4), pool.slice(0, 3))
  const listPosts = safePosts(pool.slice(4, 8), pool.slice(0, 4))

  if (!featured) return null

  return (
    <section className="bg-white">
      <div className={`${container} py-16 sm:py-20`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[var(--editable-cta-bg)]">Features and benefits</p>
            <h2 className="editable-display mt-3 text-4xl font-bold tracking-[-0.05em] text-[var(--slot4-page-text)] sm:text-5xl">Browse with more clarity</h2>
          </div>
          <Link href={primaryRoute} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <EditorialFeatureCard post={featured} href={postHref(primaryTask, featured, primaryRoute)} label={getEditableCategory(featured)} />
          <div className="grid gap-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {compact.map((post, index) => <CompactIndexCard key={post.id || post.slug} post={post} href={postHref(primaryTask, post, primaryRoute)} index={index} />)}
            </div>
            <div className="grid gap-5">
              {listPosts.map((post, index) => <ArticleListCard key={post.id || post.slug} post={post} href={postHref(primaryTask, post, primaryRoute)} index={index} />)}
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 border-t border-[var(--editable-border)] pt-10 sm:grid-cols-2 xl:grid-cols-4">
          {[
            'Browse image-led posts with clearer entry points and stronger hierarchy.',
            'Move between profiles, listings, and details without losing context.',
            'Compare content types through varied card layouts instead of one repeated template.',
            'Stay comfortable on mobile with cleaner spacing, tap targets, and reading flow.',
          ].map((item, index) => {
            const Icon = featureIcons[index]
            return (
              <div key={item} className="flex gap-4 rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-cream)] p-6">
                <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)] text-[var(--editable-cta-bg)]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="text-base leading-7 text-[var(--slot4-muted-text)]">{item}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((task) => {
            const Icon = taskIcons[task.key] || FileText
            return (
              <Link key={task.key} href={task.route} className="group rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-cream)] px-4 py-6 text-center transition duration-300 hover:-translate-y-1 hover:border-[var(--editable-cta-bg)] hover:shadow-[0_22px_60px_rgba(111,78,55,0.12)]">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)] text-[var(--editable-cta-bg)] transition group-hover:scale-105">
                  <Icon className="h-6 w-6" />
                </span>
                <p className="mt-4 text-sm font-bold uppercase tracking-[0.12em] text-[var(--slot4-page-text)]">{task.label}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = mergedPosts(posts, timeSections)
  const platformPosts = safePosts(pool.slice(0, 4), pool)
  const backgroundImage = getEditablePostImage(pool[2] || pool[0])

  if (!platformPosts.length) return null

  return (
    <>
      <section className="bg-[#fbf8f4]">
        <div className={`${container} py-16 sm:py-20`}>
          <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
            <div className="flex flex-col items-start gap-5">
              <div className="text-[5rem] font-black leading-none tracking-[-0.16em] text-[var(--editable-cta-bg)]">W</div>
              <p className="text-3xl font-bold tracking-[-0.05em] text-[var(--editable-cta-bg)]">Workspace+</p>
            </div>
            <div>
              <h2 className="editable-display text-4xl font-bold tracking-[-0.05em] text-[var(--slot4-page-text)] sm:text-5xl">Workspace+ Platform</h2>
              <p className="mt-5 max-w-4xl text-xl leading-9 text-[var(--slot4-muted-text)]">
                Explore image-first pages, profiles, and structured content through one secure-looking workspace that feels focused, premium, and easy to navigate.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                {['Workspace+', 'Contour+', 'Dose+', 'Adapt+'].map((item, index) => (
                  <span
                    key={item}
                    className={`inline-flex rounded-full px-8 py-4 text-sm font-extrabold uppercase tracking-[0.08em] ${
                      index === 0
                        ? 'bg-[var(--editable-cta-bg)] text-white'
                        : 'border border-[var(--editable-cta-bg)] text-[var(--editable-cta-bg)]'
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(16,39,51,0.82)]" />
        <div className={`${container} relative py-20 sm:py-24`}>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[5rem] font-black tracking-[-0.16em] text-[#22c7d5]">
              W
            </div>
            <h2 className="editable-display mt-10 text-balance text-4xl font-bold tracking-[-0.05em] text-[#22c7d5] sm:text-5xl">
              Ready to transform your browsing workflow?
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {platformPosts.map((post, index) => (
              <RailPostCard key={post.id || post.slug} post={post} href={postHref(primaryTask, post, primaryRoute)} index={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = mergedPosts(posts, timeSections)
  const sections = timeSections.length
    ? timeSections
    : [
        { key: 'spotlight', posts: pool.slice(0, 4), href: primaryRoute },
        { key: 'browse', posts: pool.slice(4, 8), href: primaryRoute },
        { key: 'index', posts: pool.slice(8, 12), href: primaryRoute },
      ]

  const visible = sections.filter((section) => section.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, sectionIndex) => {
        const featured = section.posts[0]
        const rest = section.posts.slice(1, 5)
        return (
          <section key={section.key} className={sectionIndex % 2 === 0 ? 'bg-white' : 'bg-[var(--slot4-warm)]'}>
            <div className={`${container} py-16 sm:py-20`}>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[var(--editable-cta-bg)]">
                    {section.key === 'spotlight' ? 'Latest focus' : section.key === 'browse' ? 'Popular now' : 'Reference'}
                  </p>
                  <h2 className="editable-display mt-3 text-4xl font-bold tracking-[-0.05em] text-[var(--slot4-page-text)] sm:text-5xl">{sectionTitle(section.key)}</h2>
                </div>
                <Link href={section.href || primaryRoute} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
                  View section <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr]">
                {featured ? (
                  <Link
                    href={postHref(primaryTask, featured, primaryRoute)}
                    className="group overflow-hidden rounded-[2rem] border border-[var(--editable-border)] bg-white shadow-[0_18px_55px_rgba(111,78,55,0.08)]"
                  >
                    <div className="grid lg:grid-cols-[1fr_0.88fr]">
                      <div className="relative min-h-[280px] overflow-hidden">
                        <img src={getEditablePostImage(featured)} alt={featured.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                      </div>
                      <div className="flex flex-col justify-center p-8 sm:p-10">
                        <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[var(--editable-cta-bg)]">{getEditableCategory(featured)}</p>
                        <h3 className="editable-display mt-4 text-3xl font-bold leading-[1.04] tracking-[-0.05em] text-[var(--slot4-page-text)] sm:text-4xl">{featured.title}</h3>
                        <p className="mt-5 text-base leading-8 text-[var(--slot4-muted-text)]">{getEditableExcerpt(featured, 180)}</p>
                        <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
                          Open detail <ChevronRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ) : null}

                <div className="grid gap-5">
                  {rest.map((post, index) => (
                    <Link
                      key={post.id || post.slug}
                      href={postHref(primaryTask, post, primaryRoute)}
                      className="group flex gap-4 overflow-hidden rounded-[1.75rem] border border-[var(--editable-border)] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(111,78,55,0.12)] sm:p-5"
                    >
                      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[1.25rem] bg-[var(--slot4-media-bg)] sm:h-32 sm:w-36">
                        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--editable-cta-bg)]">0{index + 1}</p>
                        <h3 className="mt-2 line-clamp-2 text-2xl font-bold leading-tight tracking-[-0.04em] text-[var(--slot4-page-text)]">{post.title}</h3>
                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--slot4-muted-text)]">{getEditableExcerpt(post, 118)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

export function EditableHomeCta() {
  return (
    <section id="get-app" className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-16 sm:py-20`}>
        <div className="rounded-[2rem] border border-[var(--editable-border)] bg-[linear-gradient(135deg,#102733_0%,#183848_100%)] px-8 py-14 text-center text-white shadow-[0_28px_80px_rgba(16,39,51,0.18)] sm:px-12">
          <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[#22c7d5]">{pagesContent.home.cta.badge}</p>
          <h2 className="editable-display mx-auto mt-5 max-w-4xl text-balance text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
            {pagesContent.home.cta.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/82">{pagesContent.home.cta.description}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href={pagesContent.home.cta.primaryCta.href} className="inline-flex items-center rounded-full bg-[#f39b15] px-8 py-4 text-sm font-extrabold uppercase tracking-[0.08em] text-white transition hover:brightness-95">
              {pagesContent.home.cta.primaryCta.label}
            </Link>
            <Link href={pagesContent.home.cta.secondaryCta.href} className="inline-flex items-center rounded-full border border-white/15 px-8 py-4 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-white/8">
              {pagesContent.home.cta.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
