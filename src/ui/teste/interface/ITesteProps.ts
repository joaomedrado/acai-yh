import type { IHealth } from "@/application/use-case/teste/interface/IHealth";

export interface ITesteProps {
  checkHealth: () => Promise<IHealth>;
}
