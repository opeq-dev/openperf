import type { IssueSignal } from "../../../errors";
import { matchesEnvironments } from "../../libs/rules";
import type { AlertRuleEntry } from "../../types";
import { signalKindByRule } from "./constants";
import type { SignalGroup, SignalMatch } from "./types";

interface MatchIssueSignalsParams {
  groups: ReadonlyMap<string, SignalGroup>;
  rules: AlertRuleEntry[];
  signals: IssueSignal[];
}

export const matchIssueSignals = (params: MatchIssueSignalsParams): SignalMatch[] =>
  params.rules.flatMap((entry) =>
    params.signals
      .filter(
        (signal) =>
          signal.projectId === entry.rule.projectId &&
          signalKindByRule[entry.rule.kind] === signal.kind &&
          matchesEnvironments(entry.rule.environments, signal.environments) &&
          (params.groups.get(signal.groupId)?.status ?? "ignored") !== "ignored",
      )
      .map((signal) => ({ entry, signal })),
  );
