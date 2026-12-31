import type { ActivationEntity } from "@/domain/auth/ActivationEntity";

export interface IActivationStorage {
  create: (pending: ActivationEntity) => Promise<void>;
  read: () => Promise<ActivationEntity | null>;
  clear: () => Promise<void>;
}
