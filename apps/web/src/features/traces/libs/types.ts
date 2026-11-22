export interface WaterfallRowData {
  depth: number;
  duration: number;
  failed: boolean;
  hasChildren: boolean;
  id: string;
  name: string;
  op: string;
  parentId: null | string;
  projectId: string;
  start: number;
}
