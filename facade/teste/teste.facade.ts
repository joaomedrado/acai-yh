import type { IHealth } from "@/interface/teste/server/IHealth";
import { ApiError } from "@/lib/api-error";
import { testeService, type TesteService } from "@/service/teste.service";

export class TesteFacade {
 
  constructor(private readonly testeService: TesteService) {}

  public checkHealth = async (): Promise<IHealth> => {
    try {
      const response = await this.testeService.getHealth();

      if (!response.ok) 
        throw new ApiError(response.status, "http_error", `A API respondeu com erro ${response.status}.`);

      const body: { status?: string } | null = await response.json();

      return { online: body?.status === "ok" };

    } catch (error) {

      if (error instanceof ApiError) throw error;
      if (error instanceof SyntaxError) {
        throw new ApiError(0, "invalid_body", "O servidor enviou uma resposta inválida.");
      }
      throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
    }
  };
}

export const testeFacade = new TesteFacade(testeService);
