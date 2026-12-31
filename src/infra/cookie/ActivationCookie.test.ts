// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";
import { activationCookie } from "./ActivationCookie";

const store = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn(), delete: vi.fn() }));

// next/headers só existe dentro de uma requisição do Next.
vi.mock("next/headers", () => ({ cookies: async () => store }));

const NOW = 1_800_000_000;

const saved = (value: string) => store.get.mockReturnValue({ value });

afterEach(() => {
  vi.resetAllMocks();
});

describe("activationCookie", () => {
  it("lê o que gravou, em um cookie que o JavaScript do navegador não alcança", async () => {
    await activationCookie.create(new ActivationEntity("ana@email.com", NOW));
    const [name, value, options] = store.set.mock.calls[0];
    expect(name).toBe("acai_activation");
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/auth" });

    expect(JSON.parse(value)).toEqual({ email: "ana@email.com", sent_at: NOW });

    saved(value);
    await expect(activationCookie.read()).resolves.toMatchObject({
      email: "ana@email.com",
      sentAt: NOW,
    });
  });

  it.each(["texto", "null", "{}", '{"email":1,"sent_at":1}', '{"email":"ana@email.com"}'])(
    "valor inválido vira null: %s",
    async (value) => {
      saved(value);

      await expect(activationCookie.read()).resolves.toBeNull();
    },
  );

  it("sem cookie, devolve null", async () => {
    store.get.mockReturnValue(undefined);

    await expect(activationCookie.read()).resolves.toBeNull();
  });

  it("apaga usando o mesmo path da gravação", async () => {
    await activationCookie.clear();

    expect(store.delete).toHaveBeenCalledWith({ name: "acai_activation", path: "/auth" });
  });
});
