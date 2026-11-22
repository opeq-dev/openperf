import type { I18n } from "@lingui/core";
import { msg, plural } from "@lingui/core/macro";
import type { z } from "zod";

export const getZodIssueMessage = (issue: z.core.$ZodRawIssue, i18n: I18n) => {
  if (issue.code === "invalid_type") {
    return i18n._(
      issue.input === undefined ? msg`This field is required` : msg`Enter a valid value`,
    );
  }

  if (issue.code === "too_small") {
    const minimum = Number(issue.minimum);

    if (issue.origin === "string") {
      return i18n._(
        msg`${plural(minimum, { one: "Enter at least # character", other: "Enter at least # characters" })}`,
      );
    }

    if (issue.origin === "array" || issue.origin === "set") {
      return i18n._(
        msg`${plural(minimum, { one: "Add at least # item", other: "Add at least # items" })}`,
      );
    }

    if (issue.origin === "number" || issue.origin === "int" || issue.origin === "bigint") {
      return i18n._(
        issue.inclusive === false
          ? msg`Enter a value greater than ${minimum}`
          : msg`Enter a value of at least ${minimum}`,
      );
    }

    return i18n._(msg`This value is too small`);
  }

  if (issue.code === "too_big") {
    const maximum = Number(issue.maximum);

    if (issue.origin === "string") {
      return i18n._(
        msg`${plural(maximum, { one: "Enter no more than # character", other: "Enter no more than # characters" })}`,
      );
    }

    if (issue.origin === "array" || issue.origin === "set") {
      return i18n._(
        msg`${plural(maximum, { one: "Add no more than # item", other: "Add no more than # items" })}`,
      );
    }

    if (issue.origin === "number" || issue.origin === "int" || issue.origin === "bigint") {
      return i18n._(
        issue.inclusive === false
          ? msg`Enter a value less than ${maximum}`
          : msg`Enter a value of at most ${maximum}`,
      );
    }

    return i18n._(msg`This value is too large`);
  }

  if (issue.code === "invalid_format") {
    if (issue.format === "email") {
      return i18n._(msg`Enter a valid email address`);
    }

    if (issue.format === "url") {
      return i18n._(msg`Enter a valid URL`);
    }

    return i18n._(msg`Enter a valid value`);
  }

  if (issue.code === "invalid_value") {
    return i18n._(msg`Choose one of the available options`);
  }

  return i18n._(msg`This value is invalid`);
};
