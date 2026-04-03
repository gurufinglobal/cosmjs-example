/**
 * Structured fee / gas pipeline logging for debugging (simulate → gas_wanted → fee → broadcast).
 */

export type FeeTraceEntry = {
  /** Monotonic step index for ordering */
  index: number;
  /** Short step name */
  step: string;
  /** Serializable context */
  data: Record<string, unknown>;
};

export class FeeTraceCollector {
  private nextIndex = 0;
  readonly entries: FeeTraceEntry[] = [];

  log(step: string, data: Record<string, unknown>): void {
    const entry: FeeTraceEntry = {
      index: this.nextIndex++,
      step,
      data,
    };
    this.entries.push(entry);
    console.log(`[fee] ${step}`, JSON.stringify(data));
  }
}
