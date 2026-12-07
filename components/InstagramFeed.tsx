import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../lib/media";
import "./media.css";

type InstagramPost = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
};

const POSTS = 6;

// Posts come from the Instagram API on the server, cached for an hour, so guests
// download plain lazy-loaded images and no Instagram scripts.
// Needs INSTAGRAM_ACCESS_TOKEN (long-lived token for the @goldcoastaccom professional
// account, refreshed before it expires about every 60 days). Without a token, or if
// Instagram fails, the section is left out and the page renders normally.
async function getPosts(): Promise<InstagramPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  try {
    const url = new URL("https://graph.instagram.com/me/media");
    url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink");
    url.searchParams.set("limit", String(POSTS * 2));
    url.searchParams.set("access_token", token);
    const response = await fetch(url, { next: { revalidate: 3600, tags: ["instagram"] } });
    if (!response.ok) return [];
    const { data } = (await response.json()) as { data?: InstagramPost[] };
    return (data ?? []).filter(post => post.permalink && (post.thumbnail_url || post.media_url)).slice(0, POSTS);
  } catch {
    return [];
  }
}

const altText = (caption?: string) => {
  const text = caption?.split("\n")[0].replace(/#\S+/g, "").trim();
  return text ? `Instagram post: ${text.slice(0, 120)}` : "Gold Coast Accom Instagram post";
};

export default async function InstagramFeed() {
  const posts = await getPosts();
  if (posts.length === 0) return null;
  return <section className="lp-section ig-feed" aria-labelledby="instagram-title">
    <div className="ig-feed-heading">
      <div><p className="lp-label">On Instagram</p><h2 id="instagram-title">Moments from the coast.</h2></div>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">@{INSTAGRAM_HANDLE} ↗<span className="pb-sr-only"> (opens in a new tab)</span></a>
    </div>
    <ul className="ig-feed-grid">
      {posts.map(post => <li key={post.id}>
        <a href={post.permalink} target="_blank" rel="noopener noreferrer">
          <img src={post.media_type === "VIDEO" ? post.thumbnail_url ?? post.media_url : post.media_url} alt={altText(post.caption)} loading="lazy" decoding="async" width="400" height="400" />
          {post.media_type === "VIDEO" && <span className="ig-feed-badge" aria-hidden="true">▶</span>}
          <span className="pb-sr-only"> (opens Instagram in a new tab)</span>
        </a>
      </li>)}
    </ul>
  </section>;
}
