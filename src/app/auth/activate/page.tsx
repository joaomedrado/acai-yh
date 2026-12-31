import { redirect } from "next/navigation";
import { connection } from "next/server";
import { activateAccountAction, resendCodeAction } from "@/action/auth/AuthActions";
import { Activate } from "@/ui/auth/activate/Activate";
import { activationCookie } from "@/infra/cookie/ActivationCookie";
import { sessionCookie } from "@/infra/cookie/SessionCookie";

const Page = async () => {
  // O tempo do reenvio usa a hora da visita, então esta página não pode ser gerada antes.
  await connection();
  const pending = await activationCookie.read();

  // Sem e-mail esperando: quem já entrou vai para o início, e quem não entrou vai para o login.
  if (!pending) redirect((await sessionCookie.ler()) ? "/" : "/auth/sign-in");

  return (
    <Activate
      key={pending.email}
      email={pending.email}
      secondsToResend={pending.secondsToResend()}
      activateAccountAction={activateAccountAction}
      resendCodeAction={resendCodeAction}
    />
  );
};

export default Page;
