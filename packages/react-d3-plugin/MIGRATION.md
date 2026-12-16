# Migrating @junipero/react-d3-plugin from v3 to v4

Charts are now styled with Tailwind CSS v4 and no longer depend on `@junipero/react` or `@junipero/theme`.

## Dependencies

- `@junipero/react` and `@junipero/theme` are no longer peer dependencies. You can remove them if you only installed them for charts.
- The `react` and `react-dom` peer dependencies are now `^19.0.0`.
- `d3` v7 is still required.

```bash
yarn add @junipero/react-d3-plugin d3
```

## Styles

Charts no longer use the v3 `.junipero.chart` styles from `@junipero/theme`. Import the plugin's stylesheet, along with Tailwind and the Junipero theme tokens, so that Tailwind generates the classes the charts use:

```css
@import "tailwindcss";
@import "@junipero/react/theme.css";
@import "@junipero/react-d3-plugin/theme.css";
```

## Refs

The `ChartRef`, `AxisRef`, `BarRef`, `CurveRef` and `MarkerRef` types and their imperative handles (`innerRef`, `tooltipRef`, `lineRef`, `areaRef`, `isJunipero`…) are gone. `ref` now points at the rendered element: the `<svg>` for `Chart`, and the `<g>` for `Axis`, `Bar`, `Curve` and `Marker`.

```tsx
// v3
const chartRef = useRef<ChartRef>(null);
chartRef.current.innerRef.current.getBoundingClientRect();

// v4
const chartRef = useRef<SVGSVGElement>(null);
chartRef.current.getBoundingClientRect();
```

v3's `MarkerRef` also exposed `position`, `xIndex`, `x` and `y`. Read `position` and `xIndex` from the `tooltip` callback, or compute them from `useChart().cursor`.

## Series colors

The `serie-*` Tailwind utilities and the `--main-color` / `--gradient-stop-color` CSS variables are gone. Series are now monochrome: the first one uses the foreground color, and the next ones cycle through the prism colors (pink, violet, blue, cyan, green, orange).

- `Bar` colors each stacked serie by its index.
- `Curve` takes a `serieIndex` prop (default `0`) to pick its color. Set a text color class to force any other color.

```tsx
// v3
<Curve xAxisIndex={0} yAxisIndex={1} />
<Curve className="curve:serie-sunglow" serie={other} xAxisIndex={0} yAxisIndex={1} />

// v4
<Curve xAxisIndex={0} yAxisIndex={1} />
<Curve serieIndex={1} serie={other} xAxisIndex={0} yAxisIndex={1} />
<Curve className="text-success" serie={third} xAxisIndex={0} yAxisIndex={1} />
```

## Tooltips

`Bar` and `Marker` tooltips no longer use `@junipero/react`'s `Tooltip`. They render a `ChartTooltip`, which is exported if you need it elsewhere. `tooltipProps` now accepts `ChartTooltipProps`: `container` (default `body`), `sideOffset` (default `10`), `className` and any `<div>` prop. Junipero `Tooltip` props such as `placement` or `floatingOptions` are no longer supported.

```tsx
// v3
<Marker tooltip={renderTooltip} tooltipProps={{ placement: 'top', className: 'my-tooltip' }} />

// v4
<Marker tooltip={renderTooltip} tooltipProps={{ sideOffset: 12, className: 'my-tooltip' }} />
```

## Styling parts

The `junipero`, `chart`, `axis`, `curve`, `line`, `area`, `bar`, `serie`, `dot`, `marker`, `grid`, `ticks` and `chart-tooltip` class names are replaced by `data-slot` attributes. Update your CSS selectors:

| v3 | v4 |
| --- | --- |
| `.junipero.chart` | `[data-slot=chart]` |
| `.axis`, `.ticks`, `.grid` | `[data-slot=chart-axis]` (with `data-axis="top"`, `"right"`, `"bottom"` or `"left"`), `[data-slot=chart-axis-ticks]`, `[data-slot=chart-axis-grid]` |
| `.curve`, `.curve .line`, `.curve .area`, `.curve .dot` | `[data-slot=chart-curve]`, `[data-slot=chart-curve-line]`, `[data-slot=chart-curve-area]`, `[data-slot=chart-curve-dot]` |
| `.bar`, `.bar .serie`, `.bar rect` | `[data-slot=chart-bar]`, `[data-slot=chart-bar-serie]` (with `data-serie="<key>"`), `[data-slot=chart-bar-rect]` |
| `.marker` | `[data-slot=chart-marker]`, `[data-slot=chart-marker-line]` |
| `.chart-tooltip` | `[data-slot=chart-tooltip]` |

With `@junipero/tailwind-plugin`, the `curve:`, `bar:`, `dot:` and `bar-nth-[n]:` variants are replaced by `slot-[name]:` (e.g. `slot-[chart-curve-line]:stroke-3`).

## New props

- `Curve`: `strokeStyle` (`solid`, `dashed` or `dotted`), `strokeWidth` (default `2`), `fillStyle` for areas (`gradient` by default, `solid`, `hatched`, `dotted` or `none`) and `serieIndex`.
- `Bar`: `fillStyle` (`solid` by default, `hatched`, `dotted` or `outline`). Pass an array to style each serie differently.

The `BarFillStyle`, `CurveStrokeStyle`, `CurveFillStyle`, `ChartState` and `ChartTooltipProps` types are exported.

## Unchanged

`Chart`'s `axis`, `redrawThreshold` and domain props, the `AxisObject` shape, the `xAxisIndex` / `yAxisIndex` / `series` / `tooltip` props, and `useChart()` work as in v3.
