import {
  type LogoLockupProps,
  type LogoProduct,
  ConnectLogo,
  Fold,
  Lockup,
  Mark,
  SubscribeLogo,
  Wordmark,
} from './index';

export default { title: 'react/Logo' };

const products: LogoProduct[] = [
  'poool',
  'access',
  'engage',
  'flow',
  'split',
  'pages',
  'junipero',
  'konqueror',
  'darwin',
];

const lockups: LogoLockupProps[] = [
  ...products.map(product => ({ product })),
  { product: 'darwin', cx: true },
];

export const Marks = () => (
  <div className="flex gap-5 rounded-xl border border-dashed p-5">
    { products.map(product => (
      <div key={product} className="flex flex-col items-center gap-3">
        <Mark product={product} size={40} />
        <span className="font-mono text-overline text-muted-foreground">
          { product }
        </span>
      </div>
    )) }
  </div>
);

export const Lockups = () => (
  <div className="flex flex-col rounded-xl border border-dashed">
    { ['dark', 'light'].map(theme => (
      <div
        key={theme}
        className={`${theme} flex flex-wrap gap-x-12 gap-y-6 bg-background p-6`}
      >
        { lockups.map(props => (
          <Lockup
            key={props.product + (props.cx ? '-cx' : '')}
            { ...props }
          />
        )) }
      </div>
    )) }
  </div>
);

export const Wordmarks = () => (
  <div className="flex w-fit rounded-xl border border-dashed">
    { ['dark', 'light'].map(theme => (
      <div
        key={theme}
        className={`${theme} flex flex-col gap-6 bg-background p-6`}
      >
        <Wordmark />
        <Wordmark product="darwin" />
        <Wordmark product="darwin" cx />
      </div>
    )) }
  </div>
);

export const Sizes = () => (
  <div className="flex items-end gap-6">
    { [64, 48, 32, 24, 16].map(size => (
      <div key={size} className="flex flex-col items-center gap-2">
        <Mark size={size} />
        <span className="font-mono text-xs text-muted-foreground">
          { size }px
        </span>
      </div>
    )) }
  </div>
);

export const ClearSpace = () => (
  <div className="flex flex-col gap-3">
    <span className="font-mono text-overline text-muted-foreground">
      Clear space: half the mark on every side
    </span>
    <div className="w-fit border border-dashed p-5">
      <Lockup />
    </div>
  </div>
);

export const Legacy = () => (
  <div className="light flex flex-col items-start gap-6 bg-background p-6">
    <ConnectLogo />
    <SubscribeLogo />
  </div>
);

export const Folds = () => (
  <div className="grid grid-cols-3 gap-5">
    { products.map(product => (
      <div key={product} className="flex flex-col gap-2">
        <Fold product={product} />
        <span className="font-mono text-overline text-muted-foreground">
          { product }
        </span>
      </div>
    )) }
  </div>
);

export const FoldWithContent = () => (
  <Fold product="engage" className="max-w-3xl">
    <div className="ml-auto flex h-full max-w-sm flex-col justify-end gap-3 p-10">
      <span className="font-mono text-overline uppercase">Poool Engage</span>
      <span className="font-display text-display">
        Turn readers into subscribers
      </span>
    </div>
  </Fold>
);

export const FoldRatios = () => (
  <div className="flex items-start gap-5">
    <Fold product="poool" ratio={16 / 9} className="w-80" />
    <Fold product="poool" ratio={4 / 3} className="w-60" />
    <Fold product="poool" ratio={1} className="w-48" />
  </div>
);
