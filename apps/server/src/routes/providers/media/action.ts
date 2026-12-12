import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";

export default Router().post("/", validateFields({
  fileName: u.mediaProvider.mediaProviderFileSchema,
  actionId: z.string().min(1).max(64),
  state: z.string().max(256).optional(),
}), async (req, res) => {
  const job = await u.mediaProvider.startMediaProviderAction(req.body.fileName, req.body.actionId, req.body.state ?? "");
  res.json(success({ jobId: job.jobId, label: job.label }));
});
