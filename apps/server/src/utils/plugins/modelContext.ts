import type { ToolContext } from "@toonflow/tools-scaffold/runtime";

export type ModelPlugin = { kind: "node" | "tool"; name: string; revision: string };

// 本仓库为单租户、未引入上游的本地模型（utils/localModel）与多租户（utils/multiTenant）子系统。
// trumanMap 的 agent 只用客户端世界工具，不调用本地模型；这里保留上游接口、按“无本地模型”实现。
// 以后若引入本地模型/多租户，再换回上游基于 getStatus/runLocalModel/mutatePluginModel 的真实实现。
export function createPluginModelContext(_owner?: ModelPlugin): ToolContext["model"] {
  const unsupported = (): never => {
    throw Object.assign(new Error("当前版本不支持本地模型"), { status: 400 });
  };
  return {
    async list(signal) {
      signal?.throwIfAborted();
      return [];
    },
    async run() { return unsupported(); },
    register: () => unsupported(),
    update: () => unsupported(),
    remove: () => unsupported(),
  };
}
