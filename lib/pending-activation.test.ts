// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pendingActivation } from "./pending-activation";

const store = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn(), delete: vi.fn() }));

// next/headers só existe dentro de uma requisição do Next.
vi.mock("next/headers", () => ({ cookies: async () => store }));

const NOW = 1_800_000_000;

const saved = (value: string) => store.get.mockReturnValue({ value });

beforeEach(() => {
  vi.useFakeTimers({ now: NOW * 1000 });
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe("pendingActivation", () => {
  it("lê o que gravou, em um cookie que o JavaScript do navegador não alcança", async () => {
    await pendingActivation.create("ana@email.com");
    const [name, value, options] = store.set.mock.calls[0];
    expect(name).toBe("acai_activation");
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/auth" });

    saved(value);
    await expect(pendingActivation.read()).resolves.toEqual({
      email: "ana@email.com",
      secondsToResend: 60,
    });
  });

  it.each([
    ["enviado há 20 segundos", NOW - 20, 40],
    ["enviado há muito tempo", NOW - 600, 0],
    ["com hora no futuro", NOW + 600, 60],
  ])("a contagem fica entre 0 e 60: %s", async (_name, sentAt, secondsToResend) => {
    saved(JSON.stringify({ email: "ana@email.com", sent_at: sentAt }));

    await expect(pendingActivation.read()).resolves.toMatchObject({ secondsToResend });
  });

  it.each(["texto", "null", "{}", '{"email":1,"sent_at":1}', '{"email":"ana@email.com"}'])(
    "valor inválido vira null: %s",
    async (value) => {
      saved(value);

      await expect(pendingActivation.read()).resolves.toBeNull();
    },
  );

  it("sem cookie, devolve null", async () => {
    store.get.mockReturnValue(undefined);

    await expect(pendingActivation.read()).resolves.toBeNull();
  });

  it("apaga usando o mesmo path da gravação", async () => {
    await pendingActivation.clear();

    expect(store.delete).toHaveBeenCalledWith({ name: "acai_activation", path: "/auth" });
  });
});
