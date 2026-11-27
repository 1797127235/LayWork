import { Router } from "express";
import { mkdir, realpath } from "@toonflow/file";
import { dirname, join, resolve } from "node:path";
import u from "@/utils";
import { error, success } from "@/lib/responseFormat";

const router = Router();
// 磁盘目录名固定为「未命名项目」并按序编号，改名只动列表里的显示名。
const defaultProjectName = "未命名项目";

export default router.post("/", async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  if (u.mobileLink.isMobileLinkRequest(req)) return res.status(403).json(error("请在电脑端新建项目", null, 403));
  const workspaceRoot = resolve(dirname(u.conf.path), "workspaces");
  await mkdir(workspaceRoot, { recursive: true });
  const root = await realpath(workspaceRoot);
  // mkdir 已存在时抛 EEXIST，天然挡住并发；不能先查重再建。
  for (let index = 1; index <= 1000; index++) {
    const target = join(root, index === 1 ? defaultProjectName : `${defaultProjectName} ${index}`);
    try {
      await mkdir(target);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw err;
    }
    const directory = await realpath(target);
    if (!u.workspaceFile.isWithin(root, directory)) throw new Error("项目目录超出默认工作区");
    return res.json(success({ directory }));
  }
  return res.status(409).json(error("默认工作区项目过多，请先清理后再新建", null, 409));
});