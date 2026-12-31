// @vitest-environment node
import { expect, it } from "vitest";
import { sessionCookie } from "./SessionCookie";

// Um cookie gravado antes desta mudança.
const saved =
  '{"access_token":"access","refresh_token":"refresh","expires_at":1800003600,"user":{"id":"user-1"}}';

it("lê e regrava o cookie de quem já está logado, sem mudar o formato", () => {
  const session = sessionCookie.interpretar(saved);

  expect(session).toMatchObject({ accessToken: "access", refreshToken: "refresh", userId: "user-1" });
  expect(session && sessionCookie.serializar(session)).toBe(saved);
});
