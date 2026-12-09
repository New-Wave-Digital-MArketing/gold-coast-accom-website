import "server-only";
import Image from "next/image";
import { fetchInstagramPosts } from "../lib/instagram-api";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../lib/media";
import "./media.css";

const altText = (caption?: string) => {
  const text = caption?.split("\n")[0].replace(/#\S+/g, "").trim();
  return text ? `Instagram post: ${text.slice(0, 120)}` : "Gold Coast Accom Instagram post";
};

// The grid is 3 columns under 820px (about 106px at 375px) and 6 columns above
// (about 220px in the landing container). width and height stay 400 so the square
// tile does not shift. next/image asks the optimizer for the displayed size.
const TILE_SIZES = "(max-width: 820px) 33vw, 220px";

// Posts come from the Instagram API on the server, cached for an hour, so guests
// download resized images and no Instagram scripts. Needs INSTAGRAM_ACCESS_TOKEN
// (long-lived token for the @goldcoastaccom professional account, about 60 days).
// Without a token, or if Instagram fails, the section is left out.
export default async function InstagramFeed() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return null;
  const posts = await fetchInstagramPosts(token);
  if (posts.length === 0) return null;
  return <section className="lp-section ig-feed" aria-labelledby="instagram-title">
    <div className="ig-feed-heading">
      <div><p className="lp-label">On Instagram</p><h2 id="instagram-title">Moments from the coast.</h2></div>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">@{INSTAGRAM_HANDLE} ↗<span className="pb-sr-only"> (opens in a new tab)</span></a>
    </div>
    <ul className="ig-feed-grid">
      {posts.map(post => <li key={post.id}>
        <a href={post.permalink} target="_blank" rel="noopener noreferrer">
          <Image src={post.src} alt={altText(post.caption)} width={400} height={400} sizes={TILE_SIZES} />
          {post.mediaType === "VIDEO" && <span className="ig-feed-badge" aria-hidden="true">▶</span>}
          <span className="pb-sr-only"> (opens Instagram in a new tab)</span>
        </a>
      </li>)}
    </ul>
  </section>;
}
