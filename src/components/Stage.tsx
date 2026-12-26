"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { UNIT, VIEWBOX_SIZE } from "@/lib/constants";
import type { Thing, ThingId } from "@/lib/things";
import { ThingArt } from "./ThingArt";

const CENTER = VIEWBOX_SIZE / 2;
/** The biggest circle leaves a strip empty above and below, so crop that off. */
const CROP = 11;
const RULER_X = 0;
const RULER_Y = VIEWBOX_SIZE - CROP - 6;
/** How far off to the left the thing starts when it rolls in, in game units. */
const ROLL_FROM = 330;
/** The answer is measured from the centre up and to the right, in degrees. */
const MEASURE_ANGLE = -45;

interface StageProps {
  thing: Thing & { id: ThingId };
  /** In units, like the guesses. */
  radius: number;
  guesses: number[];
  /** Once the day is over: measure the thing, and draw the guesses round it. */
  revealed: boolean;
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The day's round thing at its true size, and the ruler. Both are drawn in the
 * same fixed viewBox, so whatever size the stage is, the ratio between them (the
 * only clue the player has) is right.
 *
 * The thing only ever rolls and spins. It never scales, because its size is the
 * question. Drag it to spin it; each guess gives it a shove too.
 */
export function Stage({ thing, radius, guesses, revealed }: StageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const spinRef = useRef<SVGGElement>(null);
  const motion = useRef({ angle: 0, speed: 0, frame: 0, last: 0, held: false, from: 0 });

  const paint = useCallback(() => {
    spinRef.current?.setAttribute("transform", `rotate(${motion.current.angle.toFixed(2)})`);
  }, []);

  /** Lets the thing run down from its current speed (degrees per millisecond). */
  const coast = useCallback(() => {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(40, now - m.last);
      m.last = now;
      m.angle += m.speed * dt;
      m.speed *= Math.exp(-dt / 620);
      paint();
      if (Math.abs(m.speed) > 0.004) m.frame = requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  }, [paint]);

  const count = guesses.length;
  const seen = useRef(count);
  useEffect(() => {
    if (count > seen.current && !prefersStill()) {
      motion.current.speed = guesses[count - 1] > radius ? -0.75 : 0.75;
      coast();
    }
    seen.current = count;
  }, [count, guesses, radius, coast]);

  useEffect(() => {
    const m = motion.current;
    return () => cancelAnimationFrame(m.frame);
  }, []);

  const pointerAngle = (e: PointerEvent) => {
    const box = svgRef.current!.getBoundingClientRect();
    const x = e.clientX - (box.left + box.width / 2);
    const y = e.clientY - (box.top + box.height / 2);
    return (Math.atan2(y, x) * 180) / Math.PI;
  };

  const grab = (e: PointerEvent<SVGGElement>) => {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.held = true;
    m.speed = 0;
    m.from = pointerAngle(e);
    m.last = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const drag = (e: PointerEvent<SVGGElement>) => {
    const m = motion.current;
    if (!m.held) return;
    const to = pointerAngle(e);
    const moved = ((to - m.from + 540) % 360) - 180;
    const now = performance.now();
    m.angle += moved;
    m.speed = m.speed * 0.6 + (moved / Math.max(8, now - m.last)) * 0.4;
    m.from = to;
    m.last = now;
    paint();
  };

  const release = () => {
    const m = motion.current;
    if (!m.held) return;
    m.held = false;
    if (performance.now() - m.last > 90 || prefersStill()) return;
    m.speed = Math.max(-2.4, Math.min(2.4, m.speed));
    coast();
  };

  const size = radius * UNIT;
  const roll = {
    "--from": `${-ROLL_FROM}px`,
    "--turn": `${-Math.round((ROLL_FROM / size) * (180 / Math.PI))}deg`,
  } as CSSProperties;

  return (
    <svg
      ref={svgRef}
      className="stage"
      viewBox={`0 ${CROP} ${VIEWBOX_SIZE} ${VIEWBOX_SIZE - CROP * 2}`}
      role="img"
      aria-label={
        revealed
          ? `A ${thing.name} with a radius of ${radius} units`
          : `A ${thing.name}, and a bar 1 unit long`
      }
    >
      <g className="roll" style={roll}>
        <g transform={`translate(${CENTER} ${CENTER}) scale(${size / 100})`}>
          <g
            ref={spinRef}
            className="spin"
            onPointerDown={grab}
            onPointerMove={drag}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <ThingArt id={thing.id} />
          </g>
        </g>
      </g>

      {revealed && (
        <g fill="none" stroke="var(--ink)" strokeWidth={1.1} strokeDasharray="2.6 3">
          {guesses.map((g, i) =>
            g === radius ? null : (
              <circle key={i} className="ring" cx={CENTER} cy={CENTER} r={g * UNIT} style={{ animationDelay: `${i * 90}ms` }} />
            ),
          )}
        </g>
      )}

      <rect x={RULER_X} y={RULER_Y} width={UNIT} height={5} fill="var(--ink)" />
      <text
        x={RULER_X}
        y={RULER_Y - 4}
        fontSize={7}
        fontWeight={700}
        fill="var(--ink)"
        stroke="var(--bg)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        1 unit
      </text>

      {revealed && (
        // The bar itself, laid end to end from the centre until it reaches the edge.
        <g transform={`translate(${CENTER} ${CENTER}) rotate(${MEASURE_ANGLE})`}>
          <rect x={-1.6} y={-4.1} width={size + 3.2} height={8.2} fill="var(--bg)" />
          {Array.from({ length: Math.ceil(radius) }, (_, i) => (
            <rect
              key={i}
              x={i * UNIT + (i ? 0.8 : 0)}
              y={-2.5}
              width={Math.min(UNIT, size - i * UNIT) - (i ? 0.8 : 0) - (i + 1 < radius ? 0.8 : 0)}
              height={5}
              fill="var(--ink)"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
