"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { IHeroCarrosselProps } from "@/interface/auth/client/IHeroCarrosselProps";
import type { ISlide } from "@/interface/auth/client/ISlide";
import styles from "../../auth.module.scss";

const SLIDES_PADRAO: ISlide[] = [
  {
    id: "do-seu-jeito",
    alt: "Casal dividindo uma tigela de açaí",
    imagem: "/auth/Gemini_Generated_Image_76970fad2b2bb802.jpeg",
    titulo: "Seu açaí, do seu jeito.",
    descricao: "Escolha o copo e as frutas.",
  },
  {
    id: "cremoso",
    alt: "Mulher saboreando um copo de açaí",
    imagem: "/auth/Gemini_Generated_Image_f4976518bc6ef7f3.jpeg",
    titulo: "Cremoso até a última colherada.",
    tituloMobile: "É de fechar os olhos.",
    descricao: "Para aproveitar sem pressa.",
  },
  {
    id: "camadas",
    alt: "Crianças mostrando um copo de açaí em camadas",
    imagem: "/auth/Gemini_Generated_Image_b94849cd6c8ebc68.jpeg",
    titulo: "Monte as camadas e capriche nas frutas.",
    tituloMobile: "Olha essas camadas!",
    descricao: "Morango, banana e kiwi são um bom começo.",
  },
];

// Quanto tempo (ms) o dedo/mouse precisa ficar pressionado para ser "segurar" e não "tocar".
// A duração de cada slide fica em auth.module.scss, porque quem anima o indicador é o CSS.
const TOQUE_LONGO_MS = 250;

// Distância mínima (px) na horizontal para o gesto contar como arrastar.
const ARRASTO_MIN_PX = 40;

const ICONE = {
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const HeroCarrossel = ({ slides = SLIDES_PADRAO }: IHeroCarrosselProps) => {
  const [atual, setAtual] = useState(0);
  // Muda a cada troca para reiniciar a animação da barra (inclusive ao tocar no mesmo slide).
  const [ciclo, setCiclo] = useState(0);
  const [segurando, setSegurando] = useState(false);
  // Botão de pausa: vale até novo toque, inclusive ao trocar de slide.
  const [pausado, setPausado] = useState(false);
  const [focoTeclado, setFocoTeclado] = useState(false);
  // Fotos que falharam: saem da tela e ficam o fundo roxo e o texto.
  const [falhas, setFalhas] = useState<string[]>([]);
  const inicioToque = useRef<{ tempo: number; x: number; y: number } | null>(null);
  // O clique que o navegador dispara depois de segurar ou arrastar não troca o slide.
  const ignorarClique = useRef(false);

  if (slides.length === 0) {
    return null;
  }

  const slideAtual = slides[atual];
  const temVarios = slides.length > 1;

  const irPara = (indice: number) => {
    setAtual((indice + slides.length) % slides.length);
    setCiclo((c) => c + 1);
  };

  // A barra do slide atual termina de encher -> próximo slide (volta ao primeiro no fim).
  const aoTerminarBarra = () => irPara(atual + 1);

  const segurar = (evento: React.PointerEvent<HTMLButtonElement>) => {
    inicioToque.current = { tempo: Date.now(), x: evento.clientX, y: evento.clientY };
    ignorarClique.current = false;
    setSegurando(true);

    try {
      // Com a captura, o arrasto do mouse continua valendo fora da zona.
      evento.currentTarget.setPointerCapture(evento.pointerId);
    } catch {
      // O ponteiro já terminou: segue sem captura.
    }
  };

  const soltar = (evento: React.PointerEvent<HTMLButtonElement>) => {
    const inicio = inicioToque.current;
    inicioToque.current = null;
    setSegurando(false);

    if (!inicio) {
      return;
    }

    const x = evento.clientX - inicio.x;
    const y = evento.clientY - inicio.y;
    const arrastou = Math.abs(x) >= ARRASTO_MIN_PX && Math.abs(x) > Math.abs(y);

    ignorarClique.current = arrastou || Date.now() - inicio.tempo > TOQUE_LONGO_MS;

    if (arrastou) {
      irPara(x < 0 ? atual + 1 : atual - 1);
    }
  };

  const cancelar = () => {
    inicioToque.current = null;
    setSegurando(false);
  };

  // Segurar pausa e arrastar já trocou: só um toque rápido troca de slide aqui.
  const tocar = (destino: number) => {
    const ignorar = ignorarClique.current;
    ignorarClique.current = false;

    if (!ignorar) {
      irPara(destino);
    }
  };

  const aoTeclar = (evento: React.KeyboardEvent) => {
    ignorarClique.current = false;

    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      irPara(evento.key === "ArrowRight" ? atual + 1 : atual - 1);
    }
  };

  const gestos = {
    onPointerDown: segurar,
    onPointerUp: soltar,
    onPointerLeave: cancelar,
    onPointerCancel: cancelar,
    onContextMenu: (evento: React.MouseEvent) => evento.preventDefault(),
    onKeyDown: aoTeclar,
    onFocus: (evento: React.FocusEvent) =>
      setFocoTeclado(evento.currentTarget.matches(":focus-visible")),
    onBlur: () => setFocoTeclado(false),
  };

  return (
    <section
      className={`${styles.hero} group/hero absolute inset-x-0 top-0 isolate overflow-hidden bg-primary-strong text-on-primary md:sticky md:inset-x-auto md:top-5 md:my-5 md:ml-5 md:h-[calc(100dvh-2.5rem)] md:self-start md:rounded-xl`}
      aria-roledescription="carrossel"
      aria-label="Destaques"
      data-pausado={segurando || pausado || focoTeclado}
    >
      {/* Todas as fotos ficam empilhadas: a atual aparece por cima (crossfade) e a anterior some depois. */}
      {slides.map((item, indice) => (
        <div
          className="absolute inset-0 z-0 opacity-0 transition-opacity delay-700 duration-0 ease-linear data-[ativo=true]:z-1 data-[ativo=true]:opacity-100 data-[ativo=true]:delay-0 data-[ativo=true]:duration-700 data-[ativo=true]:ease-in-out motion-reduce:transition-none"
          data-ativo={indice === atual}
          aria-hidden={indice !== atual}
          key={item.id}
        >
          {!falhas.includes(item.id) && (
            <Image
              className="object-cover object-[center_40%]"
              src={item.imagem}
              alt={item.alt}
              fill
              sizes="(max-width: 767px) 160vw, 50vw"
              preload={indice === 0}
              onError={() => setFalhas((ids) => [...ids, item.id])}
            />
          )}
        </div>
      ))}

      <div className={`${styles.degrade} pointer-events-none absolute inset-0 z-2`} />

      {/* Zonas de toque como nos status: esquerda volta, direita avança, segurar pausa. */}
      {temVarios && (
        <>
          <button
            className="group/zona absolute inset-y-0 z-3 cursor-pointer touch-pan-y select-none focus-visible:rounded-lg focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-surface left-0 w-[35%]"
            type="button"
            aria-label="Slide anterior"
            onClick={() => tocar(atual - 1)}
            {...gestos}
          >
            <span className="absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-on-primary/92 text-primary-strong opacity-0 transition-opacity duration-180 ease-out group-hover/hero:opacity-100 group-focus-visible/zona:opacity-100 motion-reduce:transition-none md:grid left-4">
              <svg className="size-5" {...ICONE}>
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </span>
          </button>
          <button
            className="group/zona absolute inset-y-0 z-3 cursor-pointer touch-pan-y select-none focus-visible:rounded-lg focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-surface right-0 w-[65%]"
            type="button"
            aria-label="Próximo slide"
            onClick={() => tocar(atual + 1)}
            {...gestos}
          >
            <span className="absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-on-primary/92 text-primary-strong opacity-0 transition-opacity duration-180 ease-out group-hover/hero:opacity-100 group-focus-visible/zona:opacity-100 motion-reduce:transition-none md:grid right-4">
              <svg className="size-5" {...ICONE}>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </button>

          <div className="pointer-events-none absolute inset-x-0 top-safe-t z-4">
            <div
              className="absolute top-3.5 left-5 flex h-7 items-center gap-1.5 rounded-full bg-primary-strong/65 px-2.5 md:top-6 md:left-7"
              aria-hidden="true"
            >
              {slides.map((item, indice) => {
                const estado =
                  indice < atual ? "feito" : indice === atual ? "atual" : "espera";

                return (
                  <span
                    className="h-2 w-2 overflow-hidden rounded-full bg-on-primary/45 transition-[width] duration-280 ease-soft has-data-[estado=atual]:w-9 motion-reduce:transition-none"
                    key={item.id}
                  >
                    <span
                      className={`${styles.preenchimento} block size-full origin-left scale-x-0 rounded-full bg-on-primary data-[estado=feito]:scale-x-100 motion-reduce:data-[estado=atual]:scale-x-100`}
                      data-estado={estado}
                      // key com o ciclo: a barra é recriada e a animação recomeça do zero.
                      key={`${item.id}-${estado === "atual" ? ciclo : "fixo"}`}
                      onAnimationEnd={estado === "atual" ? aoTerminarBarra : undefined}
                    />
                  </span>
                );
              })}
            </div>

            <button
              className="pointer-events-auto absolute top-1.5 right-3 grid size-11 cursor-pointer place-items-center rounded-full before:absolute before:inset-2 before:rounded-full before:bg-primary-strong/65 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-surface motion-reduce:hidden md:top-4 md:right-5"
              type="button"
              aria-label={pausado ? "Retomar destaques" : "Pausar destaques"}
              onClick={() => setPausado((valor) => !valor)}
            >
              <svg className="relative size-4" {...ICONE}>
                {pausado ? (
                  <path d="M8 5l11 7-11 7z" fill="currentColor" />
                ) : (
                  <path d="M8 5v14M16 5v14" />
                )}
              </svg>
            </button>
          </div>
        </>
      )}

      {/* A key recria o bloco a cada slide, e a entrada acontece pela variante starting:. */}
      <div className={`${styles.copy} pointer-events-none absolute inset-0 z-4`}>
        <div
          className="absolute inset-x-6 bottom-14 transition-[opacity,translate] delay-160 duration-320 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none md:inset-x-8 md:bottom-8 md:max-w-115"
          key={slideAtual.id}
        >
          <p className="font-display text-display-xs font-extrabold text-balance short:text-2xl/7 md:text-display-md lg:text-display-xl">
            {slideAtual.tituloMobile ? (
              <>
                <span className="md:hidden">{slideAtual.tituloMobile}</span>
                <span className="hidden md:inline">{slideAtual.titulo}</span>
              </>
            ) : (
              slideAtual.titulo
            )}
          </p>
          <p className="mt-1 text-base/5.5 short:hidden md:mt-2 md:text-lg/6.5">
            {slideAtual.descricao}
          </p>
        </div>
      </div>
    </section>
  );
};
