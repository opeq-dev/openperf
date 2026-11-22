import type { Label } from "../../i18n";
import type { QueryTextField } from "./types";

interface CreateTextFieldParams<TName extends string> {
  label: Label;
  name: TName;
  placeholder: Label;
}

export const createTextField = <const TName extends string>({
  name,
  label,
  placeholder,
}: CreateTextFieldParams<TName>): QueryTextField<TName> => ({
  kind: "text",
  name,
  label,
  placeholder,
});
