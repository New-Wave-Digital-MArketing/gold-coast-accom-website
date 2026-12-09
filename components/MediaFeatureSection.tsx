import VideoEmbed from "./VideoEmbed";
import type { MediaFeature } from "../lib/media";
import "./media.css";

// A heading, optional copy and one video. Renders nothing without a feature,
// so pages can include it before footage exists.
// id is required and must be unique on the page: it is the section id and the
// heading id (`${id}-title`). A shared default of "video" would clash if a page
// rendered two sections.
export default function MediaFeatureSection({ feature, id }: { feature?: MediaFeature; id: string }) {
  if (!feature) return null;
  const portrait = feature.video.kind === "instagram";
  return <section className={`lp-section gv-section${portrait ? " gv-section-portrait" : ""}`} id={id} aria-labelledby={`${id}-title`}>
    <div className="gv-copy">
      <p className="lp-label">{feature.label}</p>
      <h2 id={`${id}-title`}>{feature.title}</h2>
      {feature.copy && <p>{feature.copy}</p>}
    </div>
    <VideoEmbed video={feature.video} />
  </section>;
}
