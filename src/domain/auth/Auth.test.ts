// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignInEntity } from "./SignInEntity";
import { SignUpEntity } from "./SignUpEntity";
import { ActivationEntity } from "./ActivationEntity";
import { SessionEntity } from "./SessionEntity";

const NOW = 1_800_000_000;

const newUser = {
  fullName: "Ana Souza",
  email: "ana@email.com",
  password: "123456",
  confirmPassword: "123456",
};

const invalid = expect.objectContaining({ name: "AppError", code: "validation_error" });

beforeEach(() => {
  vi.useFakeTimers({ now: NOW * 1000 });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SignInEntity", () => {
  it("guarda os dados já limpos", () => {
    const credentials = SignInEntity.validar({ email: " ana@email.com ", password: "123456" });

    expect(credentials).toMatchObject({ email: "ana@email.com", password: "123456" });
  });

  it.each([
    ["campos vazios", { email: "  ", password: "" }],
    ["tipos inesperados", { email: 123, password: {} } as never],
  ])("não existe com %s", (_nome, dados) => {
    expect(() => SignInEntity.validar(dados)).toThrow(invalid);
  });
});

describe("SignUpEntity", () => {
  it("descarta o que não foi validado (não deixa o navegador injetar role)", () => {
    const user = SignUpEntity.validar({ ...newUser, fullName: "  Ana Souza  ", role: "admin" } as never);

    expect(JSON.parse(JSON.stringify(user))).toEqual({
      _fullName: "Ana Souza",
      _email: "ana@email.com",
      _password: "123456",
    });
  });

  it.each([
    ["nome vazio", { ...newUser, fullName: "   " }],
    ["nome grande demais", { ...newUser, fullName: "a".repeat(121) }],
    ["e-mail inválido", { ...newUser, email: "ana-sem-arroba" }],
    ["senha curta", { ...newUser, password: "12345", confirmPassword: "12345" }],
    ["senhas diferentes", { ...newUser, confirmPassword: "654321" }],
    ["dados ausentes", undefined as never],
  ])("não existe com %s", (_nome, dados) => {
    expect(() => SignUpEntity.validar(dados)).toThrow(invalid);
  });
});

describe("SessionEntity", () => {
  it.each([
    ["longe de expirar", 3000, false],
    ["no limite de 10 minutos", 600, false],
    ["perto de expirar", 599, true],
    ["já vencida", -60, true],
  ])("%s: precisaRenovar", (_nome, seconds, expected) => {
    expect(new SessionEntity("a", "r", NOW + seconds, "u").precisaRenovar()).toBe(expected);
  });
});

describe("ActivationEntity", () => {
  it.each([
    ["enviado agora", 0, 60],
    ["enviado há 20 segundos", -20, 40],
    ["enviado há muito tempo", -600, 0],
    ["com hora no futuro", 600, 60],
  ])("a contagem fica entre 0 e 60: %s", (_nome, seconds, expected) => {
    expect(new ActivationEntity("ana@email.com", NOW + seconds).secondsToResend()).toBe(expected);
  });

  it("aceita só o código completo", () => {
    const pending = ActivationEntity.criar("ana@email.com");

    expect(pending.validarCodigo("482913")).toBe("482913");
    expect(() => pending.validarCodigo("4829")).toThrow(invalid);
  });

  it("criar usa a hora de agora", () => {
    expect(ActivationEntity.criar("ana@email.com").sentAt).toBe(NOW);
  });

  it("exigir sem ativação guardada lança activation_expired", () => {
    expect(() => ActivationEntity.exigir(null)).toThrow(
      expect.objectContaining({ code: "activation_expired" }),
    );
  });
});
