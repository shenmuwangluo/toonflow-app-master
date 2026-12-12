import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

export default Router().get("/", validateFields({ jobId: z.string().min(1).max(64) }, "query"), (req, res) => {
  const job = u.providerActions.getActionJob(String(req.query.jobId));
  if (!job) return void res.status(404).json(error("任务不存在或已过期", null, 404));
  res.json(success({ status: job.status, state: job.state, label: job.label, error: job.error }));
});
