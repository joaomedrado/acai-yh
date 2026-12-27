import { Suspense } from "react";
import { Teste } from "@/domain/teste/teste";

const Page = () => (
  <main>
    <Suspense fallback={<p>Carregando...</p>}>
      <Teste />
    </Suspense>
  </main>
);

export default Page;
