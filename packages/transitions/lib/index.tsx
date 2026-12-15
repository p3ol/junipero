import type { Key, ReactNode } from 'react';

import Transition, { type TransitionProps } from './Transition';

export declare interface AnimateMenuOptions extends Partial<TransitionProps> {
  time?: number;
  key?: Key;
}

export const animateMenu = (
  name: string,
  { time = 100, key, ...opts }: AnimateMenuOptions = {}
) => function animateMenuCallback (
  menu: ReactNode,
  { opened, key: k, ...props }: {
    opened?: boolean;
    key?: Key;
  } & Partial<TransitionProps> = {}
) {
  return (
    <Transition
      in={opened}
      mountOnEnter={true}
      unmountOnExit={true}
      timeout={time}
      name={name}
      key={k ?? key}
      { ...opts }
      { ...props }
    >
      { menu }
    </Transition>
  );
};

export declare interface AnimateOptions extends Partial<TransitionProps> {
  time?: number;
  key?: Key;
}

export const animate = (
  name: string,
  { time = 100, key, ...opts }: AnimateOptions = {}
) => function animateCallback (
  menu: ReactNode,
  { opened, key: k, ...props }: {
    opened?: boolean;
    key?: Key;
  } & Partial<TransitionProps> = {}
) {
  return (
    <Transition
      in={opened}
      mountOnEnter={true}
      unmountOnExit={true}
      timeout={time}
      name={name}
      key={k ?? key}
      { ...opts }
      { ...props }
    >
      { menu }
    </Transition>
  );
};

export const slideInUpMenu = animate('jp-slide-in-up-menu');
export const slideInDownMenu = animate('jp-slide-in-down-menu');

export interface AnimateModalOptions {
  time?: number;
  key?: Key;
  opts?: Partial<TransitionProps>;
}

export const animateModal = (
  name: string,
  { time = 300, ...opts } = {}
) => animate(name, { time, ...opts });

export const slideInUpModal = animateModal('jp-slide-in-up-modal');
export const slideInLeftModal = animateModal('jp-slide-in-left-modal');
export const appearBounceModal = animateModal('jp-appear-bounce-modal',
  { time: 200 });

export const slideInUp = animate('jp-slide-in-up', { time: 200 });
export const slideInDown = animate('jp-slide-in-down', { time: 200 });

export {
  default as Transition,
  TRANSITION_STATE_UNMOUNTED,
  TRANSITION_STATE_ENTER,
  TRANSITION_STATE_EXIT,
  TRANSITION_STATE_IDLE,
  TRANSITION_STATE_STARTING,
  TRANSITION_STATE_ACTIVE,
  TRANSITION_STATE_DONE,
  type TransitionProps,
  type TransitionTimeoutObject,
} from './Transition';
