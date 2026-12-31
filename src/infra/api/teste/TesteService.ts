import { env } from "@/infra/env/Env";

export class TesteService {

  getHealth = (): Promise<Response> => {
    return fetch(`${env.apiUrl}/health`);
  } 

}

export const testeService = new TesteService();
