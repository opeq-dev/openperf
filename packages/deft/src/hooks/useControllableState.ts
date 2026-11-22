import { useState } from "react";

export interface UseControllableStateParams<Value> {
  defaultValue: Value;
  onChange?: (value: Value) => void;
  value?: Value;
}

export const useControllableState = <Value>(params: UseControllableStateParams<Value>) => {
  const [uncontrolled, setUncontrolled] = useState(params.defaultValue);
  const value = params.value ?? uncontrolled;

  const setValue = (next: Value) => {
    setUncontrolled(next);
    params.onChange?.(next);
  };

  return [value, setValue] as const;
};
