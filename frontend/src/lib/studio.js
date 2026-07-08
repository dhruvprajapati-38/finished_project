export const TEMPLATE_OPTIONS = [
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'short', label: 'Short' },
  { value: 'corporate', label: 'Corporate' },
]

export const DURATION_OPTIONS = ['15s', '30s', '60s']

export const LANGUAGE_OPTIONS = ['EN', 'ES', 'FR', 'DE']

export const STARTER_PROMPTS = [
  {
    title: 'A viral recipe short for an espresso brand',
    description: 'Punchy, fast cuts with bold on-screen text',
  },
  {
    title: 'A clean corporate summary about SaaS automation',
    description: 'Calm narration over minimal motion graphics',
  },
  {
    title: 'A cinematic teaser for a travel documentary',
    description: 'Sweeping drone shots and atmospheric scoring',
  },
  {
    title: 'A 30s product explainer for a fitness app',
    description: 'Energetic, friendly tone with UI walkthroughs',
  },
]

export const TEMPLATE_CATEGORIES = [
  'All',
  'Marketing',
  'Product Ads',
  'YouTube',
  'Instagram Reels',
  'Business',
  'Education',
  'Travel',
  'Real Estate',
  'E-commerce',
]

export const VIDEO_TEMPLATES = [
  {
    id: 'tpl-1',
    title: 'Product Advertisement',
    category: 'Marketing',
    duration: '30s',
    aspect: '16:9',
    description: 'Promote your product with engaging visuals and catchy text.',
    prompt:
      'A sleek product advertisement for a skincare serum with dramatic lighting and bold on-screen text',
    accent: 'from-fuchsia-600/50 via-purple-900/60 to-neutral-900',
    icon: 'Sparkles',
  },
  {
    id: 'tpl-2',
    title: 'YouTube Intro',
    category: 'YouTube',
    duration: '15s',
    aspect: '16:9',
    description: 'Create a professional intro for your YouTube channel.',
    prompt:
      'A high-energy YouTube channel intro with a red and black theme and a motion graphics logo reveal',
    accent: 'from-red-600/60 via-red-900/50 to-neutral-900',
    icon: 'Youtube',
  },
  {
    id: 'tpl-3',
    title: 'Instagram Reel',
    category: 'Instagram Reels',
    duration: '20s',
    aspect: '9:16',
    description: 'Trendy and fast-paced reel for maximum engagement.',
    prompt:
      'A trendy, fast-paced Instagram Reel with bold captions and vibrant gradient transitions',
    accent: 'from-pink-500/60 via-purple-600/50 to-orange-500/40',
    icon: 'Instagram',
  },
  {
    id: 'tpl-4',
    title: 'Business Presentation',
    category: 'Business',
    duration: '60s',
    aspect: '16:9',
    description:
      'Present your business, services or company in a professional way.',
    prompt:
      'A polished corporate presentation video introducing a company, its team, and its mission',
    accent: 'from-slate-600/50 via-slate-800/60 to-neutral-900',
    icon: 'Users',
  },
  {
    id: 'tpl-5',
    title: 'Educational Explainer',
    category: 'Education',
    duration: '45s',
    aspect: '16:9',
    description: 'Explain a topic or lesson in an engaging and simple way.',
    prompt:
      'A friendly animated educational explainer video that breaks a complex topic into simple visuals',
    accent: 'from-emerald-600/50 via-teal-800/50 to-neutral-900',
    icon: 'GraduationCap',
  },
  {
    id: 'tpl-6',
    title: 'Travel Promotion',
    category: 'Travel',
    duration: '30s',
    aspect: '16:9',
    description: 'Showcase beautiful destinations and attract more travelers.',
    prompt:
      'A cinematic travel promo video showcasing a tropical destination with drone shots and warm color grading',
    accent: 'from-sky-500/50 via-cyan-700/50 to-neutral-900',
    icon: 'Plane',
  },
  {
    id: 'tpl-7',
    title: 'Real Estate Walkthrough',
    category: 'Real Estate',
    duration: '40s',
    aspect: '16:9',
    description: 'Give buyers a smooth virtual tour of a property.',
    prompt:
      'A smooth real estate walkthrough video highlighting a modern home interior and exterior',
    accent: 'from-amber-600/50 via-yellow-800/40 to-neutral-900',
    icon: 'Home',
  },
  {
    id: 'tpl-8',
    title: 'E-commerce Product Showcase',
    category: 'E-commerce',
    duration: '25s',
    aspect: '1:1',
    description: 'Highlight product features for your online store.',
    prompt:
      'A clean e-commerce product showcase video with a 360-degree rotation and feature callouts',
    accent: 'from-orange-500/50 via-rose-700/40 to-neutral-900',
    icon: 'ShoppingBag',
  },
  {
    id: 'tpl-9',
    title: 'Product Ads Bundle',
    category: 'Product Ads',
    duration: '30s',
    aspect: '16:9',
    description: 'A bundle-style ad highlighting multiple products at once.',
    prompt:
      'A fast-cut product ad showcasing a bundle of items with price call-outs and upbeat music',
    accent: 'from-violet-600/50 via-indigo-800/50 to-neutral-900',
    icon: 'Package',
  },
  {
    id: 'tpl-10',
    title: 'Instagram Story Promo',
    category: 'Instagram Reels',
    duration: '15s',
    aspect: '9:16',
    description: 'A vertical story-style promo built for quick engagement.',
    prompt:
      'A vertical Instagram story promo with animated stickers and a swipe-up call to action',
    accent: 'from-purple-500/50 via-pink-600/40 to-orange-400/40',
    icon: 'Instagram',
  },
  {
    id: 'tpl-11',
    title: 'Marketing Teaser',
    category: 'Marketing',
    duration: '20s',
    aspect: '16:9',
    description: 'Build anticipation for an upcoming launch or campaign.',
    prompt:
      'A teaser video building anticipation for a product launch with mysterious lighting and countdown text',
    accent: 'from-fuchsia-700/50 via-neutral-800 to-neutral-900',
    icon: 'Sparkles',
  },
  {
    id: 'tpl-12',
    title: 'YouTube Outro',
    category: 'YouTube',
    duration: '10s',
    aspect: '16:9',
    description: "Wrap up your videos with a subscribe call-to-action.",
    prompt:
      'A short YouTube outro with a subscribe button animation and end-screen video suggestions',
    accent: 'from-red-700/50 via-neutral-800 to-neutral-900',
    icon: 'Youtube',
  },
  {
    id: 'tpl-13',
    title: 'Corporate Training',
    category: 'Business',
    duration: '90s',
    aspect: '16:9',
    description: 'Onboard employees with a clear, structured training video.',
    prompt:
      'A structured corporate training video explaining a workplace policy step by step',
    accent: 'from-slate-700/50 via-zinc-800/50 to-neutral-900',
    icon: 'Users',
  },
  {
    id: 'tpl-14',
    title: 'Real Estate Listing Ad',
    category: 'Real Estate',
    duration: '30s',
    aspect: '1:1',
    description: 'A square-format listing ad optimized for social feeds.',
    prompt:
      'A square-format real estate listing ad with price, address, and key features overlaid',
    accent: 'from-amber-700/50 via-orange-900/40 to-neutral-900',
    icon: 'Home',
  },
]

export const STATUS_FLOW = [
  'PENDING',
  'GENERATING_SCRIPT',
  'RENDERING',
  'COMPLETED',
]

export const STATUS_LABELS = {
  PENDING: 'Queuing your video job',
  GENERATING_SCRIPT: 'Generating the script & shot list',
  RENDERING: 'Rendering frames and audio',
  COMPLETED: 'Your video is ready',
}

export function formatTimestamp(ts) {
  const date = new Date(ts)
  const now = Date.now()
  const diff = now - ts
  const hour = 60 * 60 * 1000
  const day = 24 * hour

  if (diff < hour) {
    const mins = Math.max(1, Math.round(diff / (60 * 1000)))
    return `${mins} min${mins > 1 ? 's' : ''} ago`
  }
  if (diff < day) {
    const hours = Math.round(diff / hour)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  }
  if (diff < 7 * day) {
    const days = Math.round(diff / day)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function truncate(text, max = 28) {
  const clean = text.trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max).trimEnd() + '...'
}

export function groupJobsByDate(jobs) {
  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime()
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000
  const startOf7DaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000

  const today = []
  const yesterday = []
  const previous7 = []
  const older = []

  for (const job of jobs) {
    if (job.createdAt >= startOfToday) today.push(job)
    else if (job.createdAt >= startOfYesterday) yesterday.push(job)
    else if (job.createdAt >= startOf7DaysAgo) previous7.push(job)
    else older.push(job)
  }

  return [
    { label: 'Today', jobs: today },
    { label: 'Yesterday', jobs: yesterday },
    { label: 'Previous 7 Days', jobs: previous7 },
    { label: 'Older', jobs: older },
  ].filter((group) => group.jobs.length > 0)
}
