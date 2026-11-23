import { ExampleFrame } from "./ExampleFrame";
import { ExampleShadow } from "./ExampleShadow";

interface ExampleProps {
  height?: number;
  path: string;
  wide?: boolean;
}

export const Example = ({ height, path, wide }: ExampleProps) => (
  <div className="my-6 overflow-hidden rounded-xl border bg-fd-card">
    {wide || height ? (
      <ExampleFrame height={height} path={path} wide={wide} />
    ) : (
      <ExampleShadow path={path} />
    )}
  </div>
);
