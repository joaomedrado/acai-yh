"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type ReactNode,
  type TransitionEvent,
} from "react";

type ToastType = "success" | "error" | "warning" | "information";

interface IToastOptions {
  type: ToastType;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

interface IToast extends IToastOptions {
  id: number;
  state: "open" | "closing";
  // Muda quando a mesma mensagem chega de novo, para reiniciar o tempo.
  repeat: number;
}

interface IToastContext {
  showToast: (options: IToastOptions) => void;
  clearToasts: () => void;
}

// Classes completas por tipo: o Tailwind não encontra nomes montados com variável.
const TOAST_TYPES = {
  success: {
    label: "Sucesso",
    pill: "bg-success-bg text-success-text",
    icon: <path d="M3 8.5l3.25 3.25L13 5" />,
    duration: 5000,
    role: "status",
  },
  error: {
    label: "Erro",
    pill: "bg-error-bg text-error",
    icon: <path d="M8 3v6M8 12.5h.01" />,
    duration: null,
    role: "alert",
  },
  warning: {
    label: "Aviso",
    pill: "bg-warning-bg text-warning-text",
    icon: <path d="M8 2.25L14.25 13.25H1.75zM8 6.5v3M8 11.5h.01" />,
    duration: null,
    role: "alert",
  },
  information: {
    label: "Informação",
    pill: "bg-primary-soft text-primary",
    icon: <path d="M8 3.5h.01M8 7v5.5" />,
    duration: 6000,
    role: "status",
  },
} as const;

const DESKTOP_QUERY = "(width >= 48rem)";
const DESKTOP_LIMIT = 3;
const MOBILE_LIMIT = 1;

const subscribeToDesktop = (onChange: () => void) => {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const isDesktopNow = () => window.matchMedia(DESKTOP_QUERY).matches;

const isDesktopOnServer = () => true;

const isOpen = (toast: IToast) => toast.state === "open";

const isSameMessage = (a: IToastOptions, b: IToastOptions) =>
  a.type === b.type && a.title === b.title && a.description === b.description;

const ToastContext = createContext<IToastContext | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast precisa estar dentro de ToastProvider.");
  }

  return context;
};

interface IToastCardProps {
  toast: IToast;
  // Quantos toasts esperam a vez (só aparece no mobile).
  waiting: number;
  onClose: (id: number) => void;
  onRemove: (id: number) => void;
}

const ToastCard = ({ toast, waiting, onClose, onRemove }: IToastCardProps) => {
  const { id, state, repeat, title, description, action } = toast;
  const { label, pill, icon, role, duration: typeDuration } = TOAST_TYPES[toast.type];
  // Toast com ação não expira.
  const duration = action ? null : typeDuration;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const remaining = useRef(duration ?? 0);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    remaining.current = duration ?? 0;
  }, [duration, repeat]);

  // O tempo pausa com mouse ou foco no cartão e continua de onde parou.
  useEffect(() => {
    if (duration === null || state === "closing" || hovered || focused) {
      return;
    }

    const startedAt = Date.now();
    const timer = setTimeout(() => onClose(id), remaining.current);

    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [duration, repeat, state, hovered, focused, id, onClose]);

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const from = event.relatedTarget;

    if (from instanceof HTMLElement && !event.currentTarget.contains(from)) {
      previousFocus.current = from;
    }

    setFocused(true);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocused(false);
    }
  };

  const close = () => {
    onClose(id);
    previousFocus.current?.focus();
  };

  const handleAction = () => {
    close();
    action?.onClick();
  };

  // O espaço na pilha é o último a fechar: só então o toast sai da tela.
  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (
      state === "closing" &&
      event.target === event.currentTarget &&
      event.propertyName === "grid-template-rows"
    ) {
      onRemove(id);
    }
  };

  return (
    <div
      className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-240 ease-soft data-[state=closing]:delay-180 data-[state=open]:grid-rows-[1fr] motion-reduce:duration-1 motion-reduce:data-[state=closing]:delay-120 starting:data-[state=open]:grid-rows-[0fr]"
      data-state={state}
      onTransitionEnd={handleTransitionEnd}
    >
      <div
        className="min-h-0 overflow-hidden data-[state=open]:overflow-visible"
        data-state={state}
      >
        <div className="pb-2.5">
          <div
            className="pointer-events-auto relative rounded-lg border border-border-soft bg-surface px-5 pt-4 pb-4.5 shadow-toast transition-[opacity,translate,scale] duration-280 ease-soft data-[state=closing]:-translate-y-2 data-[state=closing]:opacity-0 data-[state=closing]:duration-180 data-[state=closing]:ease-in starting:-translate-y-3 starting:scale-98 starting:opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:transition-opacity motion-reduce:duration-120 motion-reduce:ease-linear motion-reduce:data-[state=closing]:duration-120 motion-reduce:data-[state=closing]:ease-linear"
            data-state={state}
            role={role}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={handleFocus}
            onBlur={handleBlur}
          >
            <span
              className={`inline-flex items-center gap-1.5 rounded-full py-1.5 pr-3 pl-2.25 text-badge font-bold ${pill}`}
            >
              <svg
                className="size-4 shrink-0 transition-[scale] delay-60 duration-240 ease-soft starting:scale-80 motion-reduce:transition-none"
                viewBox="0 0 16 16"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icon}
              </svg>
              {label}
            </span>

            {waiting > 0 && (
              <span className="absolute top-4 right-15 inline-flex h-7 items-center rounded-full bg-primary-soft px-3 text-sm font-bold text-primary">
                Mais {waiting}
              </span>
            )}

            <p className="mt-2.5 font-display text-lg/6 font-bold text-text">{title}</p>

            {description && (
              <p className="mt-0.5 text-label/5.25 text-text-muted">{description}</p>
            )}

            {action && (
              <button
                className="mt-0.5 -mb-2.5 inline-flex min-h-11 cursor-pointer items-center text-label font-bold text-primary underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-primary"
                type="button"
                onClick={handleAction}
              >
                {action.label}
              </button>
            )}

            <button
              className="absolute top-2.25 right-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-text-muted hover:bg-primary-soft hover:text-primary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary"
              type="button"
              aria-label="Fechar notificação"
              onClick={close}
            >
              <svg
                className="size-4.5"
                viewBox="0 0 18 18"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 4l10 10M14 4L4 14" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  // Ordem de chegada. Os abertos que passam do limite esperam a vez.
  const [toasts, setToasts] = useState<IToast[]>([]);
  const nextId = useRef(0);
  const isDesktop = useSyncExternalStore(
    subscribeToDesktop,
    isDesktopNow,
    isDesktopOnServer,
  );
  const limit = isDesktop ? DESKTOP_LIMIT : MOBILE_LIMIT;

  const closeToast = useCallback((id: number) => {
    setToasts((current) =>
      current.map((toast) => (toast.id === id ? { ...toast, state: "closing" } : toast)),
    );
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (options: IToastOptions) => {
      const id = nextId.current++;

      setToasts((current) => {
        const repeated = current.find(
          (toast) => isOpen(toast) && isSameMessage(toast, options),
        );

        // Mensagem igual não duplica, só reinicia o tempo.
        if (repeated) {
          return current.map((toast) =>
            toast === repeated
              ? { ...toast, action: options.action, repeat: toast.repeat + 1 }
              : toast,
          );
        }

        // No mobile, Success e Information cedem o lugar para a mensagem nova.
        const visible = current.find(isOpen);
        const givesWay =
          limit === MOBILE_LIMIT &&
          visible !== undefined &&
          TOAST_TYPES[visible.type].role === "status";

        const previous = givesWay
          ? current.map((toast): IToast =>
              toast === visible ? { ...toast, state: "closing" } : toast,
            )
          : current;

        return [...previous, { ...options, id, state: "open", repeat: 0 }];
      });
    },
    [limit],
  );

  // Fecha os visíveis e descarta os que ainda esperavam.
  const clearToasts = useCallback(() => {
    setToasts((current) => {
      const waiting = current.filter(isOpen).slice(limit);

      return current
        .filter((toast) => !waiting.includes(toast))
        .map((toast) => ({ ...toast, state: "closing" }));
    });
  }, [limit]);

  const context = useMemo(() => ({ showToast, clearToasts }), [showToast, clearToasts]);

  const openToasts = toasts.filter(isOpen);
  const waitingToasts = openToasts.slice(limit);
  const waiting = isDesktop ? 0 : waitingToasts.length;
  // A mais nova fica em cima.
  const visibleToasts = toasts
    .filter((toast) => !waitingToasts.includes(toast))
    .reverse();

  return (
    <ToastContext.Provider value={context}>
      {children}

      <section
        className="pointer-events-none fixed inset-x-3 top-15 z-50 mt-safe-t mr-safe-r ml-safe-l flex flex-col short:top-3 md:right-auto md:left-11 md:top-20 md:w-95"
        aria-label="Notificações"
        aria-live="polite"
      >
        {visibleToasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            waiting={isOpen(toast) ? waiting : 0}
            onClose={closeToast}
            onRemove={removeToast}
          />
        ))}
      </section>
    </ToastContext.Provider>
  );
};
