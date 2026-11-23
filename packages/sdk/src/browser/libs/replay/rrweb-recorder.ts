import { buildRecordOptions } from "./build-record-options";
import type { RecordFunction, ReplayOptions, ReplayRecorder, StartRecorderParams } from "./types";

export interface RrwebRecorderParams {
  load: () => Promise<RecordFunction>;
  options: ReplayOptions;
}

export class RrwebRecorder implements ReplayRecorder {
  private record: RecordFunction | undefined;
  private stopped = false;
  private stopRecording: (() => void) | undefined;

  constructor(private readonly params: RrwebRecorderParams) {}

  start({ emit }: StartRecorderParams): void {
    void this.params
      .load()
      .then((record) => {
        if (this.stopped) {
          return;
        }

        this.record = record;
        this.stopRecording = record({
          ...buildRecordOptions(this.params.options),
          emit: (event, isCheckout) => emit(event, isCheckout === true),
        });
      })
      .catch(() => undefined);
  }

  stop(): void {
    this.stopped = true;
    this.stopRecording?.();
  }

  takeFullSnapshot(): void {
    this.record?.takeFullSnapshot(true);
  }
}
