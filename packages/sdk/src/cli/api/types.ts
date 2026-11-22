import type { SourceMapFile } from "../libs/source-maps";

export interface UploadedSourceMaps {
  skipped: SourceMapFile[];
  uploaded: SourceMapFile[];
}
