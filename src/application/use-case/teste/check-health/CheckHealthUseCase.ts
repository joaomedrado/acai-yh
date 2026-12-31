import type { IHealth } from "@/application/use-case/teste/interface/IHealth";
import type { ITesteFacade } from "@/application/use-case/teste/interface/ITesteFacade";

export class CheckHealthUseCase {

  constructor(private readonly testeFacade: ITesteFacade) {}

  public checkHealth = (): Promise<IHealth> => this.testeFacade.checkHealth();
}
