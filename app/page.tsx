"use client";

import { useRouter } from "next/navigation";
import { signOutAction } from "@/actions/auth/auth.actions";

const Home = () => {
  const router = useRouter();

  const handleLogOut = async () => {
    const result = await signOutAction();

    if (result.ok) {
      router.push("/auth/sign-in");
      return;
    }

    console.error(result.code, result.message);
  };

  return (
    <main>
      <h1>Olá, Mundo!</h1>
      <p>EU AMO GABI</p>
      <button type="button" onClick={handleLogOut}>
        Sair
      </button>
    </main>
  );
};

export default Home;
