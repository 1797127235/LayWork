/**
 * 次数额度 Durable Object：按调用方 idFromName 一个实例（每 IP 一个 + 全局一个）。
 * 只限「次数」不限体积（体积已由单文件 20 MiB 上限隐式封顶）；UTC 日切重置。
 * DO 单线程串行处理，读-改-写天然原子，无并发竞态。
 */
type GrantRequest = { limit: number };
type GrantResponse = { ok: true } | { ok: false; status: number; message: string };

export class RateLimiter {
    constructor(private readonly state: DurableObjectState, _env: unknown) {}

    async fetch(request: Request): Promise<Response> {
        const { limit } = (await request.json()) as GrantRequest;
        if (!Number.isFinite(limit) || limit <= 0) return Response.json({ ok: false, status: 400, message: "无效额度" } satisfies GrantResponse);
        const day = new Date().toISOString().slice(0, 10);
        const stored = await this.state.storage.get<{ day: string; count: number }>("quota");
        const count = stored && stored.day === day ? stored.count : 0;
        if (count >= limit) return Response.json({ ok: false, status: 429, message: `今日上传次数已用完（${limit} 次/日），明天恢复` } satisfies GrantResponse);
        await this.state.storage.put("quota", { day, count: count + 1 });
        return Response.json({ ok: true } satisfies GrantResponse);
    }
}
