import { RELEASES_URL } from "../../constants";
import { pickRelease } from "./pick-release";
import { releasesSchema } from "./releases-schema";

export const findLatestRelease = async () => {
  const response = await fetch(RELEASES_URL, {
    headers: { accept: "application/vnd.github+json" },
  });

  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for the list of releases`);
  }

  return pickRelease(releasesSchema.parse(await response.json()));
};
