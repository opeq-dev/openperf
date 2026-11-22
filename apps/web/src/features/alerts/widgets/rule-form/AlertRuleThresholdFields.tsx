import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Input, List, Select } from "@openperf/deft";

import { alertKinds } from "../../constants";
import type { AlertRuleFormState } from "../../hooks";
import { formatWindow } from "../../libs";

const comparisonOptions = [
  { value: "above", label: msg`Above` },
  { value: "below", label: msg`Below` },
] as const;

const windowOptions = [1, 5, 10, 15, 30, 60, 180, 1440] as const;

interface AlertRuleThresholdFieldsProps {
  form: AlertRuleFormState;
  readOnly: boolean;
}

export const AlertRuleThresholdFields = ({ form, readOnly }: AlertRuleThresholdFieldsProps) => {
  const { t, i18n } = useLingui();
  const spike = form.values.kind === "issue_spike";
  const unit = alertKinds.find((item) => item.kind === form.values.kind)?.unit;

  const comparisons = comparisonOptions.map((item) => ({
    value: item.value,
    label: i18n._(item.label),
  }));

  const windows = windowOptions.map((minutes) => ({
    value: String(minutes),
    label: formatWindow({ minutes, i18n }),
  }));

  return (
    <>
      <List.Field
        description={
          spike
            ? t`Fires when one error group reaches this many events.`
            : t`Fires when the value crosses it and resolves when it's back.`
        }
        htmlFor="alert-threshold"
        label={t`Threshold`}
        layout="wrap"
      >
        {!spike && (
          <Select.Root
            disabled={readOnly}
            items={comparisons}
            onValueChange={(next: null | string) =>
              next && form.setValue("comparison", next === "below" ? "below" : "above")
            }
            value={form.values.comparison}
          >
            <Select.Trigger
              className="w-28 shrink-0 justify-between"
              id="alert-comparison"
              variant="field"
            />
            <Select.Content>
              {comparisons.map((item) => (
                <Select.Item key={item.value} value={item.value}>
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        )}
        <Input.Root
          className="min-w-0 flex-1"
          disabled={readOnly}
          extra={
            unit ? <span className="shrink-0 text-body-md text-muted">{i18n._(unit)}</span> : null
          }
          id="alert-threshold"
          inputMode="decimal"
          max={form.values.kind === "failure_rate" ? 100 : undefined}
          min={spike ? 1 : 0}
          onChange={(event) => form.setValue("threshold", event.target.value)}
          required={true}
          step={spike ? 1 : "any"}
          type="number"
          value={form.values.threshold}
          variant="field"
        />
      </List.Field>
      <List.Field
        description={t`How far back each check looks. Checks run every minute.`}
        htmlFor="alert-window"
        label={t`Window`}
        layout="wrap"
      >
        <Select.Root
          disabled={readOnly}
          items={windows}
          onValueChange={(next: null | string) =>
            next && form.setValue("windowMinutes", Number(next))
          }
          value={String(form.values.windowMinutes)}
        >
          <Select.Trigger className="w-full justify-between" id="alert-window" variant="field" />
          <Select.Content>
            {windows.map((item) => (
              <Select.Item key={item.value} value={item.value}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </List.Field>
    </>
  );
};
