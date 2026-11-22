import { Button, Toast, toastManager } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function ToastBasic() {
  return (
    <Preview overlay={true}>
      <Toast.Provider>
        <Button.Root
          onClick={() => {
            toastManager.add({ title: "Title", description: "Description" });
          }}
        >
          Show toast
        </Button.Root>
      </Toast.Provider>
    </Preview>
  );
}
