import { Button, Toast, toastManager } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ToastBasic() {
  return (
    <Preview>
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
