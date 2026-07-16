import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'Image and profile discovery',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: '',
    primaryLinks: [
      { label: 'Images', href: '/images' },
      { label: 'Profiles', href: '/profiles' },
      { label: 'Listings', href: '/listings' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Contact us', href: '/contact' },
      secondary: { label: 'Browse', href: '/' },
    },
  },
  footer: {
    tagline: 'Precision image and profile discovery',
    description: 'Browse visual posts, professional profiles, listings, and supporting resources through a clearer product-style interface.',
    columns: [
      {
        title: 'Explore',
        links: [
          { label: 'Images', href: '/images' },
          { label: 'Profiles', href: '/profiles' },
          { label: 'Listings', href: '/listings' },
          { label: 'PDF Library', href: '/pdf' },
        ],
      },
      {
        title: 'Site',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      },
    ],
    bottomNote: 'Designed for focused browsing, clear comparison, and confident decisions.',
  },
  commonLabels: {
    readMore: 'Read more',
    viewAll: 'View all',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Related',
    published: 'Published',
  },
} as const
