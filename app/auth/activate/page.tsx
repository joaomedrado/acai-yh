import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Activate } from "@/domain/auth/activate/activate";
import { pendingActivation } from "@/lib/pending-activation";
import { session } from "@/lib/session";

// Sem Suspense aqui: o cadastro fica na tela até esta página estar pronta, e a folha não pisca vazia.
const Page = async () => {
  // O tempo do reenvio usa a hora da visita, então esta página não pode ser gerada antes.
  await connection();
  const pending = await pendingActivation.read();

  // Sem e-mail esperando: quem já entrou vai para o início, e quem não entrou vai para o login.
  if (!pending) redirect((await session.ler()) ? "/" : "/auth/sign-in");

  return <Activate key={pending.email} {...pending} />;
};

export default Page;
