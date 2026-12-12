import { randomUUID } from "node:crypto";

export type ProviderActionJob = {
  jobId: string;
  fileName: string;
  actionId: string;
  status: "running" | "succeeded" | "failed";
  state: string;
  label: string;
  error: string;
  startedAt: number;
};

// ACT: 按钮任务只放进程内存，不落盘。刷新或重启后回到初始文案，由供应商自己重新检测真实状态。
const actionJobTtl = 60 * 60 * 1000;
const actionJobRunningTtl = 2 * 60 * 60 * 1000;
const actionJobs = new Map<string, ProviderActionJob>();

function pruneExpired(now: number) {
  for (const [jobId, job] of actionJobs) {
    const ttl = job.status === "running" ? actionJobRunningTtl : actionJobTtl;
    if (now - job.startedAt > ttl) actionJobs.delete(jobId);
  }
}

export function startActionJob(
  input: { fileName: string; actionId: string; label: string },
  run: () => Promise<{ state: string; label: string }>,
) {
  const now = Date.now();
  pruneExpired(now);
  const job: ProviderActionJob = {
    jobId: randomUUID(), fileName: input.fileName, actionId: input.actionId,
    status: "running", state: "", label: input.label, error: "", startedAt: now,
  };
  actionJobs.set(job.jobId, job);
  void (async () => {
    try {
      const result = await run();
      actionJobs.set(job.jobId, { ...job, status: "succeeded", state: result.state, label: result.label });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      actionJobs.set(job.jobId, { ...job, status: "failed", error: message.slice(0, 4000) });
    }
  })();
  return job;
}

export function getActionJob(jobId: string) {
  const job = actionJobs.get(jobId);
  return job ? { ...job } : undefined;
}
