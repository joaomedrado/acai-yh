import type { IHealth } from "@/application/use-case/teste/interface/IHealth";
import type { ITesteFacade } from "@/application/use-case/teste/interface/ITesteFacade";
import { AppError } from "@/domain/error/AppError";
import { testeService, type TesteService } from "@/infra/api/teste/TesteService";

export class TesteFacade implements ITesteFacade {
 
  constructor(private readonly testeService: TesteService) {}

  public checkHealth = async (): Promise<IHealth> => {
    try {
      const response = await this.testeService.getHealth();

      if (!response.ok) 
        throw new AppError("http_error", `A API respondeu com erro ${response.status}`);

      const body: { status?: string } | null = await response.json();

      return { online: body?.status === "ok" };

    } catch (error) {

      if (error instanceof AppError) throw error;
      if (error instanceof SyntaxError) {
        throw new AppError("invalid_body", "O servidor enviou uma resposta inválida.");
      }
      throw new AppError("network_error", "Não foi possível conectar ao servidor.");
    }
  };
}

export const testeFacade = new TesteFacade(testeService);
