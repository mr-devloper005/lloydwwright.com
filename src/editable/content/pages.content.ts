import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Image and profile discovery workspace',
      description: 'Explore image-led posts, profiles, listings, and supporting content through a polished product-style interface.',
      openGraphTitle: 'Image and profile discovery workspace',
      openGraphDescription: 'Browse visual content, profile pages, listings, and supporting resources in one refined experience.',
      keywords: ['image discovery', 'profile platform', 'visual content', 'digital workspace'],
    },
    hero: {
      badge: '',
      title: ['Powering discovery with', 'cleaner visual browsing'],
      description: 'Explore image-first posts, curated profiles, and structured listings through a bold interface built for scanning, comparing, and following detail.',
      primaryCta: { label: 'Explore visuals', href: '/image' },
      secondaryCta: { label: 'View profiles', href: '/profile' },
      searchPlaceholder: 'Search images, profiles, listings, and topics',
      focusLabel: 'Focus',
      featureCardBadge: 'featured workspace',
      featureCardTitle: 'A strong home for image-led content and profile detail.',
      featureCardDescription: 'The experience keeps discovery visual on the surface and detailed when visitors move deeper.',
    },
    intro: {
      badge: 'About the platform',
      title: 'Built for visual browsing, profile depth, and faster comparison.',
      paragraphs: [
        'The platform brings image-led posts, structured profiles, and browseable content into one interface with a stronger sense of hierarchy and pace.',
        'Visitors can start from a bold first impression, move into detail quickly, and keep exploring related content without feeling lost.',
        'Each section is designed to support scanning, comparison, and decision-making on both desktop and mobile.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'A split hero designed for image-first storytelling.',
        'Clean sections that separate featured content from supporting material.',
        'Multiple card formats to keep discovery varied and readable.',
        'Sharper detail pages for profiles, visuals, documents, and listings.',
      ],
      primaryLink: { label: 'Browse images', href: '/image' },
      secondaryLink: { label: 'See profiles', href: '/profile' },
    },
    cta: {
      badge: 'Start exploring',
      title: 'Move from first impression to full detail without losing context.',
      description: 'Browse image-led content, profile pages, and structured posts through one focused interface designed for comparison and follow-through.',
      primaryCta: { label: 'Browse Visuals', href: '/image' },
      secondaryCta: { label: 'Contact Us', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Browse the newest posts in this section.',
    },
  },
  about: {
    badge: 'Our Story',
    title: 'A cleaner interface for visual discovery and professional detail.',
    description: `${slot4BrandConfig.siteName} is designed to make image-led browsing, profile discovery, and supporting resources feel connected and easy to move through.`,
    paragraphs: [
      'The experience favors clarity, visual rhythm, and concise information blocks so visitors can evaluate content faster.',
      'From broad discovery on the homepage to deeper review on detail pages, the interface keeps context visible and navigation simple.',
    ],
    values: [
      {
        title: 'Visual clarity',
        description: 'The interface uses stronger hierarchy, spacious layouts, and purposeful contrast to make content easier to scan.',
      },
      {
        title: 'Connected content surfaces',
        description: 'Profiles, image posts, listings, documents, and articles stay linked so people can keep exploring naturally.',
      },
      {
        title: 'Decision-ready detail',
        description: 'Detail pages are structured to support comparison, confidence, and quick follow-through.',
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Reach out through a page that feels like part of the product.',
    description: 'Tell us what you want to publish, review, or launch and we will route your message through the right conversation.',
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: 'Search',
      description: 'Search posts, topics, categories, and content across the site.',
    },
    hero: {
      badge: 'Search the archive',
      title: 'Find images, profiles, listings, and supporting content faster.',
      description: 'Use keywords, categories, and content types to discover posts from every active section of the site.',
      placeholder: 'Search by keyword, topic, category, or title',
    },
    resultsTitle: 'Latest searchable content',
  },
  create: {
    metadata: {
      title: 'Create',
      description: 'Create and submit new content for the site.',
    },
    locked: {
      badge: 'Creator access',
      title: 'Login to create new content.',
      description: 'Use your account to open the publishing workspace and create posts for the active sections of this site.',
    },
    hero: {
      badge: 'Publishing workspace',
      title: 'Create content for every active section.',
      description: 'Choose the content type, add details, and prepare a clean post with images, links, summary, and body content.',
    },
    formTitle: 'Content details',
    submitLabel: 'Submit content',
    successTitle: 'Content submitted successfully.',
  },
  auth: {
    login: {
      metadataDescription: 'Login page for this site.',
      badge: 'Member access',
      title: 'Welcome back to your publishing space.',
      description: 'Login to continue browsing, managing submissions, and creating new content from your account.',
      formTitle: 'Login',
      submitLabel: 'Continue',
      noAccount: 'No account matched these details. Create an account first, then login.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Signup page for this site.',
      badge: 'Site access',
      title: 'Create your account and start publishing.',
      description: 'Create an account to access the publishing workspace, save details, and submit content through the site.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Login',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
