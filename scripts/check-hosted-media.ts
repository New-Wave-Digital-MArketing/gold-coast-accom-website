import path from "node:path";
import { hostedMediaBudgetErrors } from "../lib/hosted-media-budget.ts";
import { HOSTED_VIDEO_MAX_BYTES, POSTER_MAX_BYTES, pageMedia } from "../lib/media.ts";

const errors = hostedMediaBudgetErrors(pageMedia, path.join(process.cwd(), "public"), {
  videoMax: HOSTED_VIDEO_MAX_BYTES,
  posterMax: POSTER_MAX_BYTES,
});

if (errors.length > 0) {
  console.error("Hosted media is outside the size budget:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
