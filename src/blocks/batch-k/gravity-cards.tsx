"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./gravity-cards.module.css";

const CARDS = ["Signal", "Motion", "Layout", "Type", "Play"];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Falling = { id: number; x: number; y: number; vy: number; rot: number; squash: number; landed: boolean; delay: number; bounces: number };

export default function GravityCards({ params }: DemoProps) {
  const gravity = clamp(Number(params.gravity ?? 55), 0, 100);
  const bounce = clamp(Number(params.bounce ?? 55), 0, 100);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<Falling[]>([]);
  const rafRef = useRef(0);
  const reducedRef = useRef(false);
  const [size, setSize] = useState({ w: 400, h: 220 });
  const [cards, setCards] = useState<Falling[]>([]);
  const [falling, setFalling] = useState(false);

  const cardW = size.w * 0.28;
  const cardH = cardW * 1.32;
  const targetY = (id: number) => size.h - cardH - 18 - id * 4;
  const targetX = (id: number) => size.w * 0.5 + (id - 2) * size.w * 0.045;
  const gravityStep = 0.14 + gravity * 0.0036;
  const restitution = 0.18 + bounce * 0.005;

  function pile(): Falling[] {
    return CARDS.map((_, id) => ({
      id,
      x: targetX(id),
      y: targetY(id),
      vy: 0,
      rot: id % 2 === 0 ? 7 : -7,
      squash: 1,
      landed: true,
      delay: 0,
      bounces: 0,
    }));
  }

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const next = { w: root.clientWidth || 400, h: root.clientHeight || 220 };
      setSize(next);
      if (!cardsRef.current.some((card) => !card.landed)) {
        const settled = pile();
        cardsRef.current = settled;
        setCards(settled);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (cards.length > 0) return;
    const settled = pile();
    cardsRef.current = settled;
    setCards(settled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  function step() {
    let active = false;
    const next = cardsRef.current.map((card) => {
      if (card.delay > 0) {
        card.delay -= 1;
        active = true;
        return { ...card };
      }
      if (card.landed) {
        card.squash += (1 - card.squash) * 0.18;
        if (Math.abs(card.squash - 1) > 0.01) active = true;
        return { ...card };
      }
      active = true;
      card.vy += gravityStep;
      card.y += card.vy;
      card.rot += card.vy * 0.55;
      const floor = targetY(card.id);
      if (card.y >= floor) {
        card.y = floor;
        if (bounce > 0 && Math.abs(card.vy) > 1.4 && card.bounces < 2) {
          card.vy = -card.vy * restitution;
          card.bounces += 1;
          card.squash = 0.8;
        } else {
          card.landed = true;
          card.vy = 0;
          card.rot = card.id % 2 === 0 ? 7 : -7;
          card.squash = 0.82;
        }
      }
      return { ...card };
    });
    cardsRef.current = next;
    setCards(next);
    rafRef.current = active ? requestAnimationFrame(step) : 0;
    if (!active) setFalling(false);
  }

  function drop() {
    if (falling) return;
    if (reducedRef.current) {
      const settled = pile();
      cardsRef.current = settled;
      setCards(settled);
      return;
    }
    window.cancelAnimationFrame(rafRef.current);
    const fallingCards = CARDS.map((_, id) => ({
      id,
      x: targetX(id) + (id % 2 === 0 ? -12 : 12),
      y: -cardH - id * size.h * 0.26 - 24,
      vy: 0.6 + id * 0.18,
      rot: id * 38,
      squash: 1,
      landed: false,
      delay: id * 4,
      bounces: 0,
    }));
    cardsRef.current = fallingCards;
    setCards(fallingCards);
    setFalling(true);
    rafRef.current = requestAnimationFrame(step);
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.hud} aria-hidden="true">
        <span>GRAVITY · CARDS</span>
        <span>{falling ? "FALLING" : "STACKED"}</span>
      </div>
      <span className={styles.ground} aria-hidden="true" />
      {cards.map((card) => (
        <span
          key={card.id}
          className={styles.card}
          aria-hidden="true"
          style={{
            inlineSize: cardW,
            blockSize: cardH,
            transform: `translate3d(${card.x - cardW / 2}px, ${card.y}px, 0) rotate(${card.rot}deg) scale(1, ${card.squash})`,
            zIndex: card.id + 1,
          }}
        >
          <span className={styles.tag}>{String(card.id + 1).padStart(2, "0")}</span>
          <span className={styles.title}>{CARDS[card.id]}</span>
          <span className={styles.line} />
        </span>
      ))}
      <button type="button" className={styles.drop} onClick={drop} aria-label="撒牌">
        撒牌
      </button>
      <span className={styles.srOnly} aria-live="polite">{falling ? "正在落牌" : "已落定"}</span>
    </div>
  );
}
