import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, Button, Code, Table } from "@openperf/deft";
import { ATTR_TELEMETRY_SDK_LANGUAGE } from "@openperf/shared/attributes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  errorCommitFindSuspectCommitOptions,
  type ErrorGroupDetail,
  type ErrorOccurrence,
} from "@/libs/api";

import { ErrorSuspectCommit } from "../../components";
import { listStackItems } from "../../libs";

interface StackTraceProps {
  error: Pick<ErrorGroupDetail, "id">;
  occurrence: Pick<ErrorOccurrence, "resourceAttributes" | "stack">;
}

export const StackTrace = ({ error, occurrence }: StackTraceProps) => {
  const { t } = useLingui();
  const [view, setView] = useState<"all" | "app" | "raw">("app");
  const stack = occurrence.stack ?? "";
  const language = occurrence.resourceAttributes[ATTR_TELEMETRY_SDK_LANGUAGE];
  const frameItems = listStackItems({ collapseLibraries: false, language, stack });
  const hasFrames = frameItems.some((item) => item.kind === "frame");
  const hasLibraryFrames = frameItems.some((item) => item.kind === "frame" && !item.frame.inApp);
  const { data: suspect } = useQuery({
    ...errorCommitFindSuspectCommitOptions({ path: { id: error.id } }),
    enabled: Boolean(occurrence.stack),
    select: (data) => data.suspect,
  });
  const items =
    view === "app" ? listStackItems({ collapseLibraries: true, language, stack }) : frameItems;

  return (
    <Block.Root aria-label={t`Stack trace`}>
      <Block.Header>
        <Block.Title>
          <Trans>Stack trace</Trans>
        </Block.Title>
        {occurrence.stack && (
          <Block.Actions>
            {hasLibraryFrames && view !== "raw" && (
              <Button.Root
                onClick={() => setView(view === "app" ? "all" : "app")}
                size="xs"
                variant="ghost"
              >
                {view === "app" ? <Trans>Show all frames</Trans> : <Trans>Only app frames</Trans>}
              </Button.Root>
            )}
            <Button.Root
              onClick={() => setView(view === "raw" ? "app" : "raw")}
              size="xs"
              variant="ghost"
            >
              {view === "raw" ? <Trans>Frames</Trans> : <Trans>Raw</Trans>}
            </Button.Root>
          </Block.Actions>
        )}
      </Block.Header>
      {occurrence.stack === null && (
        <p className="text-muted">
          <Trans>No stack trace captured.</Trans>
        </p>
      )}
      {occurrence.stack !== null && (view === "raw" || !hasFrames) && (
        <Code.Root code={occurrence.stack} />
      )}
      {occurrence.stack !== null && view !== "raw" && hasFrames && (
        <Table.Root columns="minmax(0,max-content) minmax(0,1fr) auto" density="compact">
          <Table.Body>
            {items.map((item) =>
              item.kind === "frame" ? (
                <Table.Row key={item.key}>
                  <Table.Cell
                    area="title"
                    tone={item.frame.inApp ? "default" : "muted"}
                    truncate={true}
                    weight={item.frame.inApp ? "medium" : "regular"}
                  >
                    {item.frame.callee ?? t`anonymous`}
                  </Table.Cell>
                  <Table.Cell tone="muted" truncate={true}>
                    {item.frame.file}
                  </Table.Cell>
                  <Table.Cell area="aside" numeric={true} tone="icon">
                    {[item.frame.line, item.frame.column].filter((part) => part !== null).join(":")}
                  </Table.Cell>
                </Table.Row>
              ) : (
                <Table.Row key={item.key}>
                  <Table.Cell
                    area="title"
                    className="col-span-full"
                    tone={item.kind === "library" ? "icon" : "default"}
                    truncate={true}
                    weight={item.kind === "library" ? "regular" : "medium"}
                  >
                    {item.kind === "library" ? (
                      <Plural one="# library frame" other="# library frames" value={item.count} />
                    ) : (
                      <Trans>Caused by: {item.title}</Trans>
                    )}
                  </Table.Cell>
                </Table.Row>
              ),
            )}
          </Table.Body>
        </Table.Root>
      )}
      {suspect && <ErrorSuspectCommit suspect={suspect} />}
    </Block.Root>
  );
};
