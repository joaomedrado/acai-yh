import type { IHealthError } from "@/ui/teste/interface/IHealthError";
import type { IHealth } from "@/application/use-case/teste/interface/IHealth";

export type HealthStatus = { ok: true; data: IHealth } | ({ ok: false } & IHealthError);
