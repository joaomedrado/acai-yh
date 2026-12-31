import { CheckHealthUseCase } from "@/application/use-case/teste/check-health/CheckHealthUseCase";
import { testeFacade } from "@/infra/api/teste/TesteFacade";

export const checkHealthUseCase = new CheckHealthUseCase(testeFacade);
