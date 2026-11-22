import { SOURCE_MAP_PREFIX } from "./constants";

interface GetSourceMapKeyParams {
  id: string;
  projectId: string;
}

export const getSourceMapKey = (params: GetSourceMapKeyParams) =>
  `${SOURCE_MAP_PREFIX}/${params.projectId}/${params.id}.map`;
