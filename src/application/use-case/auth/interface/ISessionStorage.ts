import type { SessionEntity } from "@/domain/auth/SessionEntity";

export interface ISessionStorage {
  criar: (session: SessionEntity) => Promise<void>;
  ler: () => Promise<SessionEntity | null>;
  apagar: () => Promise<void>;
}
