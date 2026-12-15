import {
  type EffectCallback,
  type DependencyList,
  type Ref,
  type RefObject,
  type SetStateAction,
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';

export declare interface UseEventListenerOptions {
  target?: EventTarget | null;
  ref?: RefObject<EventTarget | null>;
  enabled?: boolean;
}

export const useEventListener = (
  name: string,
  handler: (e: any) => any,
  deps: DependencyList = [],
  opts?: UseEventListenerOptions,
) => {
  const savedHandlerRef = useRef<typeof handler | null>(null);

  useEffect(() => {
    savedHandlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const t = opts?.ref?.current || opts?.target || globalThis;
    const isSupported = !!t.addEventListener;

    if (!isSupported || opts?.enabled === false) {
      return () => {};
    }

    const eventListener = (event: Event) => savedHandlerRef.current?.(event);
    t.addEventListener(name, eventListener, false);

    return () => {
      t.removeEventListener(name, eventListener);
    };
  }, [
    name, opts?.target, opts?.ref, opts?.enabled,
    // eslint-disable-next-line react-hooks/exhaustive-deps,@eslint-react/exhaustive-deps
    ...deps,
  ]);
};

export declare interface UseIntervalOptions {
  enabled?: boolean;
  layoutEffect?: boolean;
}

export const useInterval = (
  cb: EffectCallback,
  time: number,
  changes: DependencyList = [],
  {
    enabled = true,
    layoutEffect = false,
  }: UseIntervalOptions = {}
) => {
  const returnedCallbackRef = useRef<ReturnType<EffectCallback>>(null);

  (layoutEffect ? useLayoutEffect : useEffect)(() => {
    if (!enabled) {
      return;
    }

    const interval = setInterval(() => {
      returnedCallbackRef.current = cb();
    }, time);

    return () => {
      clearInterval(interval);
      (
        returnedCallbackRef.current as Exclude<ReturnType<EffectCallback>, void>
      )?.();
    };
  }, changes);
};

export declare interface UseTimeoutOptions {
  enabled?: boolean;
  layoutEffect?: boolean;
}

export const useTimeout = (
  cb: EffectCallback,
  time: number,
  changes: DependencyList = [],
  {
    enabled = true,
    layoutEffect = false,
  }: UseTimeoutOptions = {}
) => {
  const returnedCallbackRef = useRef<ReturnType<EffectCallback>>(null);

  (layoutEffect ? useLayoutEffect : useEffect)(() => {
    if (!enabled) {
      return;
    }

    const timeout = setTimeout(() => {
      returnedCallbackRef.current = cb();
    }, time);

    return () => {
      clearTimeout(timeout);
      (
        returnedCallbackRef.current as Exclude<ReturnType<EffectCallback>, void>
      )?.();
    };
  }, changes);
};

interface UseAfterMountOptions {
  layoutEffect?: boolean;
}

const useAfterMount = (
  cb: EffectCallback,
  changes: DependencyList = [],
  {
    layoutEffect = false,
  }: UseAfterMountOptions = {}
) => {
  const mountedRef = useRef(false);

  (layoutEffect ? useLayoutEffect : useEffect)(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;

      return;
    }

    return cb();
  }, changes);
};

export const useEffectAfterMount = (
  cb: EffectCallback,
  changes: DependencyList = [],
) => useAfterMount(cb, changes);

export const useLayoutEffectAfterMount = (
  cb: EffectCallback,
  changes: DependencyList = []
) => useAfterMount(cb, changes, { layoutEffect: true });

export declare interface UseControllableStateOptions<T> {
  value?: T;
  defaultValue?: T;
  onChange?(value: T): void;
}

export const useControllableState = <T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [
  T,
  (next: SetStateAction<T>) => void,
] => {
  const [uncontrolledValue, setUncontrolledValue] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolledValue;
  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);

  currentRef.current = current;
  onChangeRef.current = onChange;

  const setValue = useCallback((next: SetStateAction<T>) => {
    const resolved = typeof next === 'function'
      ? (next as (prev: T) => T)(currentRef.current)
      : next;

    if (Object.is(resolved, currentRef.current)) {
      return;
    }

    currentRef.current = resolved;

    if (!isControlled) {
      setUncontrolledValue(resolved);
    }

    onChangeRef.current?.(resolved);
  }, [isControlled]);

  return [current, setValue];
};

export const useMergedRefs = <T>(...refs: (Ref<T> | undefined)[]) =>
  useCallback((node: T) => {
    refs.forEach(ref => {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as RefObject<T>).current = node;
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps,@eslint-react/exhaustive-deps
  }, refs);

export declare interface UseOpenStateOptions {
  defaultOpen?: boolean;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?(open: boolean): void;
}

export declare interface OpenState {
  opened: boolean;
  disabled?: boolean;
  open(): void;
  close(): void;
  toggle(): void;
  setOpened(open: boolean): void;
}

export const useOpenState = ({
  defaultOpen = false,
  disabled,
  open,
  onOpenChange,
}: UseOpenStateOptions): OpenState => {
  const [opened, setOpened] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  useEffect(() => {
    if (disabled) {
      setOpened(false);
    }
  }, [disabled, setOpened]);

  return useMemo(() => ({
    opened: !disabled && opened,
    disabled,
    open: () => {
      if (!disabled) {
        setOpened(true);
      }
    },
    close: () => setOpened(false),
    toggle: () => {
      if (!disabled) {
        setOpened(o => !o);
      }
    },
    setOpened: (o: boolean) => {
      if (!disabled || !o) {
        setOpened(o);
      }
    },
  }), [disabled, opened, setOpened]);
};

export declare type PortalContainer = string | Element | DocumentFragment;

export const usePortalContainer = (container?: PortalContainer | null) => {
  const [node, setNode] = useState<Element | null>(null);

  useLayoutEffect(() => {
    setNode(typeof container === 'string'
      ? document.querySelector(container)
      : null);
  }, [container]);

  return {
    ready: typeof container !== 'string' || !!node,
    container: typeof container === 'string' ? node : container,
  };
};

export const usePresence = <T extends HTMLElement>(present: boolean) => {
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(present);

  useEffect(() => {
    if (present) {
      setMounted(true);

      return;
    }

    const node = ref.current;
    const animationName = node ? getComputedStyle(node).animationName : '';

    if (!node || !animationName || animationName === 'none') {
      setMounted(false);

      return;
    }

    const onAnimationEnd = (e: AnimationEvent) => {
      if (e.target === node) {
        setMounted(false);
      }
    };

    node.addEventListener('animationend', onAnimationEnd);
    node.addEventListener('animationcancel', onAnimationEnd);

    return () => {
      node.removeEventListener('animationend', onAnimationEnd);
      node.removeEventListener('animationcancel', onAnimationEnd);
    };
  }, [present]);

  return [present || mounted, ref] as const;
};
