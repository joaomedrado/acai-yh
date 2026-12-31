import type { ReactNode } from "react";
import { Suspense } from "react";
import { Auth } from "@/ui/auth/Auth";

const AuthLayout = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<p>Carregando...</p>}>
    <Auth>{children}</Auth>
  </Suspense>
);

export default AuthLayout;