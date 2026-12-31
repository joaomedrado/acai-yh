import { Suspense } from "react";
import { checkHealthUseCase } from "@/infra/di/TesteDependencies";
import { Teste } from "@/ui/teste/Teste";

const Page = () => (
  <main>
    <Suspense fallback={<p>Carregando...</p>}>
      <Teste checkHealth={checkHealthUseCase.checkHealth} />
    </Suspense>
  </main>
);

export default Page;
