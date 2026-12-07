import VideoEmbed from "./VideoEmbed";
import type { MediaFeature } from "../lib/media";
import "./media.css";

// A heading, optional copy and one video. Renders nothing without a feature,
// so pages can include it before footage exists.
export default function MediaFeatureSection({ feature, id = "video" }: { feature?: MediaFeature; id?: string }) {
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
