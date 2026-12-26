import type { IHealthError } from "@/interface/teste/client/IHealthError";
import type { IHealth } from "@/interface/teste/server/IHealth";

export type HealthStatus = { ok: true; data: IHealth } | ({ ok: false } & IHealthError);
