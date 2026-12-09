export interface PostEntry {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
}

// Add real posts here
export const POSTS: PostEntry[] = [];

export function getPostBySlug(slug: string): PostEntry | undefined {
  return POSTS.find((post) => post.slug === slug);
}
