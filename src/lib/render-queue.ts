type Job = {
  id: string;
  run: (signal: AbortSignal) => Promise<unknown>;
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  controller: AbortController;
};

export class RenderQueue {
  private current: Job | null = null;
  private pending: Job[] = [];

  get activeId() {
    return this.current?.id ?? null;
  }

  get pendingCount() {
    return this.pending.length;
  }

  enqueue<T>(id: string, run: (signal: AbortSignal) => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.pending.push({
        id,
        run,
        resolve: resolve as (value: unknown) => void,
        reject,
        controller: new AbortController(),
      });
      this.next();
    });
  }

  cancel(id: string): boolean {
    const index = this.pending.findIndex((job) => job.id === id);
    if (index >= 0) {
      const [job] = this.pending.splice(index, 1);
      job.controller.abort();
      job.reject(new Error(`Cancelled ${id}`));
      return true;
    }

    if (this.current?.id === id) {
      this.current.controller.abort();
      return true;
    }

    return false;
  }

  private next() {
    if (this.current || this.pending.length === 0) return;

    const job = this.pending.shift();
    if (!job) return;
    this.current = job;

    job
      .run(job.controller.signal)
      .then((value) => job.resolve(value))
      .catch((error) => job.reject(error))
      .finally(() => {
        this.current = null;
        this.next();
      });
  }
}
