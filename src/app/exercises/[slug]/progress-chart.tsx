'use client';

import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import { LocalDate } from '@/components/local-date';
import type { Measure } from '@/database/database.type';
import { formatSet } from '@/exercises/format';
import { useTexts } from '@/i18n/language-provider';
import type { BestSet } from '@/progress/progress.service';
import { getTicks } from '@/progress/ticks';

const WIDTH = 288;
const HEIGHT = 112;
const LEFT = 32;
const RIGHT = 8;
const TOP = 8;
const BOTTOM = 8;
const MAX_DOTS = 20;
const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export function ProgressChart({ sets, measure }: { sets: BestSet[]; measure: Measure }) {
  const texts = useTexts().progress;
  const [selected, setSelected] = useState(sets.length - 1);
  const set = sets[selected] ?? sets[sets.length - 1];
  const start = sets[0].startedAt.getTime();
  const duration = sets[sets.length - 1].startedAt.getTime() - start || 1;
  const xs = sets.map(
    ({ startedAt }) => LEFT + ((startedAt.getTime() - start) / duration) * (WIDTH - LEFT - RIGHT),
  );
  const hasWeight = sets.some(({ weightKg }) => weightKg !== null);
  const plots = [
    ...(hasWeight
      ? [{ label: texts.weight, values: sets.map(({ weightKg }) => weightKg ?? 0) }]
      : []),
    { label: texts.amount[measure], values: sets.map(({ amount }) => amount) },
  ];

  function select({ currentTarget, clientX }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect();
    const x = ((clientX - left) / width) * WIDTH;
    const distances = xs.map(each => Math.abs(each - x));

    setSelected(distances.indexOf(Math.min(...distances)));
  }

  function move(event: KeyboardEvent) {
    const step = KEY_STEPS[event.key];

    if (step) {
      event.preventDefault();
      setSelected(Math.min(sets.length - 1, Math.max(0, selected + step)));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-neutral-400 text-sm">{hasWeight ? texts.heaviest : texts.longest}</p>
      <p className="flex justify-between gap-3 text-sm">
        <span className="font-semibold">{formatSet(set, measure)}</span>
        <span className="text-neutral-400">
          <LocalDate value={set.startedAt} format="day" />
        </span>
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={texts.title}
        aria-valuemin={1}
        aria-valuemax={sets.length}
        aria-valuenow={selected + 1}
        aria-valuetext={formatSet(set, measure)}
        onPointerDown={select}
        onPointerMove={select}
        onKeyDown={move}
        className="flex cursor-crosshair touch-pan-y select-none flex-col gap-3"
      >
        {plots.map(({ label, values }) => (
          <Plot key={label} label={label} values={values} xs={xs} selected={selected} />
        ))}
      </div>
      <p className="flex justify-between pl-8 text-neutral-400 text-xs">
        <LocalDate value={sets[0].startedAt} format="day" />
        <LocalDate value={sets[sets.length - 1].startedAt} format="day" />
      </p>
    </div>
  );
}

function Plot({
  label,
  values,
  xs,
  selected,
}: {
  label: string;
  values: number[];
  xs: number[];
  selected: number;
}) {
  const ticks = getTicks(values);
  const lowest = ticks[0];
  const range = ticks[ticks.length - 1] - lowest;
  const toY = (value: number) =>
    HEIGHT - BOTTOM - ((value - lowest) / range) * (HEIGHT - TOP - BOTTOM);
  const points = values.map((value, index) => ({ x: xs[index], y: toY(value) }));
  const current = points[selected];

  return (
    <div>
      <p className="text-neutral-400 text-xs">{label}</p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="w-full">
        {ticks.map(tick => (
          <g key={tick}>
            <line
              x1={LEFT}
              x2={WIDTH - RIGHT}
              y1={toY(tick)}
              y2={toY(tick)}
              className="stroke-neutral-800"
            />
            <text
              x={LEFT - 8}
              y={toY(tick)}
              textAnchor="end"
              dominantBaseline="central"
              className="fill-neutral-400 text-[11px] tabular-nums"
            >
              {tick}
            </text>
          </g>
        ))}
        <line
          x1={current.x}
          x2={current.x}
          y1={TOP}
          y2={HEIGHT - BOTTOM}
          className="stroke-neutral-600"
        />
        <polyline
          points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-lime-600"
        />
        {points.length <= MAX_DOTS &&
          points.map(({ x, y }) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="4"
              strokeWidth="2"
              className="fill-lime-600 stroke-neutral-900"
            />
          ))}
        <circle
          cx={current.x}
          cy={current.y}
          r="6"
          strokeWidth="2"
          className="fill-lime-600 stroke-neutral-100"
        />
      </svg>
    </div>
  );
}
