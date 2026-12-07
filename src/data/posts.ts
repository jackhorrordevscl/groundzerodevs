// Reads /gz-feed/feed.json for the Posts section. A bad entry is left out; it never hides the rest.

export interface PostCard {
  permalink: string;
  postedAt: Date;
  caption: string; // first line
  count: number; // images in the post
  webp: string;
  avif: string | null;
  width: number;
  height: number;
}

const MAX = 6;
// A plain file name inside /gz-feed/, never a path.
const IMAGE = /^post-\d+-\d+\.(webp|avif)$/;

const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
const image = (value: unknown): string | null => (typeof value === 'string' && IMAGE.test(value) ? value : null);

function card(entry: unknown): PostCard | null {
  const post = record(entry);
  const images = Array.isArray(post.images) ? post.images : [];
  const cover = record(images[0]);
  const webp = image(cover.webp);
  const { permalink, posted_at: posted } = post;
  if (!webp || typeof permalink !== 'string' || !permalink.startsWith('https://www.instagram.com/')) return null;
  const postedAt = new Date(typeof posted === 'string' ? posted : '');
  if (Number.isNaN(postedAt.getTime())) return null;
  return {
    permalink,
    postedAt,
    caption: typeof post.caption === 'string' ? post.caption.split('\n')[0] : '',
    count: images.length,
    webp,
    avif: image(cover.avif),
    width: Number(cover.width) || 0,
    height: Number(cover.height) || 0,
  };
}

export function selectPosts(feed: unknown): PostCard[] {
  const { version, posts } = record(feed);
  if (version !== 1 || !Array.isArray(posts)) return [];
  return posts
    .map(card)
    .filter((c): c is PostCard => c !== null)
    .slice(0, MAX);
}
