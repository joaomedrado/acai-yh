import type { IHealth } from "@/application/use-case/teste/interface/IHealth";

export interface ITesteFacade {
  checkHealth: () => Promise<IHealth>;
}
