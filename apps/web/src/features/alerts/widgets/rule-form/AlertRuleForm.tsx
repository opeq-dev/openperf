import type { ReactNode } from "react";

import type { AlertRuleFormState } from "../../hooks";
import { AlertRuleConditionFields } from "./AlertRuleConditionFields";
import { AlertRuleDeliveryFields } from "./AlertRuleDeliveryFields";
import { AlertRuleGeneralFields } from "./AlertRuleGeneralFields";

interface AlertRuleFormProps {
  children?: ReactNode;
  form: AlertRuleFormState;
  id?: string;
  isNew: boolean;
  onSubmit: () => void;
  readOnly: boolean;
}

export const AlertRuleForm = ({
  id,
  form,
  readOnly,
  isNew,
  onSubmit,
  children,
}: AlertRuleFormProps) => (
  <form
    className="flex flex-col gap-8"
    id={id}
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
  >
    <AlertRuleGeneralFields form={form} isNew={isNew} readOnly={readOnly} />
    <AlertRuleConditionFields form={form} readOnly={readOnly} />
    <AlertRuleDeliveryFields form={form} readOnly={readOnly} />
    {children}
  </form>
);
