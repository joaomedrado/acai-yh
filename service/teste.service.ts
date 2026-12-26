import { env } from "@/lib/env";

export class TesteService {

  getHealth = (): Promise<Response> => {
    return fetch(`${env.apiUrl}/health`);
  } 

}

export const testeService = new TesteService();
