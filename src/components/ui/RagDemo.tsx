"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { demoQueries } from "@/data/hero-demo";
import type { DemoBus } from "@/components/three/EmbeddingCloud";
import { getMotionProfile } from "@/lib/device";
import { SearchIcon } from "@/components/ui/Icons";

const EmbeddingCloud = dynamic(() => import("@/components/three/EmbeddingCloud"), { ssr: false });

const STATUS = ["typing", "embedding query", "retrieving top-k", "generating", "grounded answer", "next query"];

/** Splits an answer into stream tokens; "[1]" style markers become citation tokens. */
function tokenize(answer: string) {
  return answer.match(/\[\d\]|\s+|[^\s[]+/g) ?? [];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The hero centrepiece: a RAG system in action.
 * query types → embedding lands in the point cloud → top-k chunks with scores → cited answer streams.
 * Loops through demo queries, pauses off-screen / in background tabs, static with reduced motion.
 */
export default function RagDemo() {
  const root = useRef<HTMLDivElement>(null);
  const bus = useRef<DemoBus>({ qi: 0, phase: 0 });
  const [qi, setQi] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState(0);
  const [nChunks, setNChunks] = useState(0);
  const [nTokens, setNTokens] = useState(0);
  const [vectors, setVectors] = useState(4096);

  const q = demoQueries[qi];
  const tokens = tokenize(q.answer);

  useEffect(() => {
    // same count the cloud draws (kept in sync with cloudSize in EmbeddingCloud)
    const n = getMotionProfile().lowPower ? 1536 : 4096;
    queueMicrotask(() => setVectors(n));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bus.current.phase = 4;
      queueMicrotask(() => {
        setTyped(demoQueries[0].query);
        setPhase(4);
        setNChunks(3);
        setNTokens(tokenize(demoQueries[0].answer).length);
      });
      return;
    }

    let alive = true;
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { rootMargin: "80px" });
    io.observe(root.current!);

    // waits `ms` of *visible* time; freezes while off-screen or in a background tab
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        if (!alive) throw new Error("stop");
        if (!onScreen || document.hidden) {
          await sleep(200);
          continue;
        }
        const step = Math.min(left, 60);
        await sleep(step);
        left -= step;
      }
    };
    const go = (p: number) => {
      bus.current.phase = p;
      setPhase(p);
    };

    (async () => {
      for (let k = 0; ; k++) {
        const i = k % demoQueries.length;
        const d = demoQueries[i];
        const toks = tokenize(d.answer);
        bus.current.qi = i;
        setQi(i);
        setTyped("");
        setNChunks(0);
        setNTokens(0);
        go(0);
        await wait(k === 0 ? 900 : 450);
        for (let c = 1; c <= d.query.length; c++) {
          setTyped(d.query.slice(0, c));
          await wait(24 + Math.random() * 34);
        }
        await wait(380);
        go(1);
        await wait(850);
        go(2);
        for (let j = 1; j <= d.chunks.length; j++) {
          setNChunks(j);
          await wait(240);
        }
        await wait(380);
        go(3);
        for (let t = 1; t <= toks.length; t++) {
          setNTokens(t);
          await wait(/^\s+$/.test(toks[t - 1]) ? 8 : 30 + Math.random() * 40);
        }
        go(4);
        await wait(3200);
        go(5);
        await wait(650);
      }
    })().catch(() => {});

    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);

  const clearing = phase === 5;

  return (
    <div ref={root} className="relative">
      <p className="sr-only">
        Animated demo of a retrieval-augmented generation (RAG) system: a question about business documents is
        embedded, the closest document chunks are retrieved with relevance scores, and an answer streams in with
        citations to those sources.
      </p>

      <div aria-hidden className="glass overflow-hidden rounded-2xl md:rounded-[20px]">
        {/* window chrome */}
        <div className="flex h-10 items-center gap-3 border-b border-line px-4">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="mono truncate text-[0.7rem] text-muted">rag-system — knowledge base · sample data</span>
          <span className="ml-auto flex items-center gap-2 mono text-[0.68rem] text-muted">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose" />
            live
          </span>
        </div>

        {/* command bar */}
        <div className="border-b border-line p-3 md:p-4">
          <div className="flex h-12 items-center gap-3 rounded-xl border border-line-strong bg-bg/70 px-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
            <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
            <p className="min-w-0 flex-1 truncate text-[0.92rem] text-fg md:text-[0.98rem]">
              {typed || <span className="text-dim">Ask your business data…</span>}
              {phase === 0 && <span className="caret ml-px inline-block h-[1.05em] w-px translate-y-[0.18em] bg-fg" />}
            </p>
            <span className="mono hidden rounded-md border border-line px-1.5 py-0.5 text-[0.65rem] text-muted sm:inline">⌘K</span>
            <span
              className={`mono rounded-md px-2 py-1 text-[0.68rem] transition-colors duration-300 ${
                phase >= 1 && phase <= 3 ? "bg-accent text-bg" : "bg-surface-2 text-muted"
              }`}
            >
              {phase >= 1 && phase <= 3 ? "running" : "ask ↵"}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-[1.15fr_1fr]">
          {/* embedding space */}
          <div className="relative h-[230px] border-b border-line sm:h-[280px] md:h-auto md:min-h-[380px] md:border-b-0 md:border-r">
            <div className="grid-lines absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000,transparent)]" />
            <EmbeddingCloud bus={bus} className="absolute inset-0" />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3 md:p-4">
              <span className="label !text-[0.62rem]">embedding space</span>
              <span className="mono flex items-center gap-2 text-[0.66rem] text-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                    phase >= 1 && phase <= 3 ? "bg-orchid" : phase === 4 ? "bg-fg" : "bg-line-strong"
                  }`}
                />
                {STATUS[phase]}
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap gap-x-4 gap-y-1 p-3 mono text-[0.62rem] text-dim md:p-4">
              <span>{vectors.toLocaleString("en-US")} vectors</span>
              <span>cosine</span>
              <span>top-k = 3</span>
              <span className="ml-auto flex items-center gap-1.5">
                <span className="bg-accent h-1.5 w-1.5 rounded-full" /> query
              </span>
            </div>
          </div>

          {/* retrieval + answer */}
          <div className={`flex flex-col gap-4 p-3 transition-opacity duration-500 md:p-5 ${clearing ? "opacity-0" : "opacity-100"}`}>
            <div>
              <p className="label !text-[0.62rem]">retrieved context</p>
              <ul className="mt-2.5 space-y-2">
                {q.chunks.map((c, i) => {
                  const shown = i < nChunks;
                  return (
                    <li
                      key={i}
                      className={`rounded-lg border border-line bg-bg/50 px-3 py-2.5 transition-[opacity,transform] duration-500 ease-[var(--ease-silk)] ${
                        shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                      }`}
                    >
                      <div className="flex items-center gap-2 mono text-[0.64rem] text-muted">
                        <span className="text-orchid">[{i + 1}]</span>
                        <span className="truncate">{c.source}</span>
                        <span className="ml-auto tabular-nums text-fg">{c.score.toFixed(2)}</span>
                      </div>
                      <p className="mt-1 truncate text-[0.8rem] text-fg/85">{c.text}</p>
                      <div className="mt-2 h-px overflow-hidden bg-line">
                        <div
                          className="bg-accent h-full origin-left transition-transform duration-700 ease-[var(--ease-silk)]"
                          style={{ transform: `scaleX(${shown ? c.score : 0})` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex-1">
              <p className="label flex items-center gap-2 !text-[0.62rem]">
                answer
                {phase >= 3 && <span className="text-dim normal-case tracking-normal">· grounded in 3 sources</span>}
              </p>
              <p className="mt-2.5 min-h-[5.5em] text-[0.86rem] leading-relaxed text-fg/90 md:text-[0.9rem]">
                {tokens.slice(0, nTokens).map((t, i) =>
                  /^\[\d\]$/.test(t) ? (
                    <span
                      key={i}
                      className="mono mx-0.5 inline-flex h-[1.35em] translate-y-[-0.08em] items-center rounded-[5px] border border-orchid/40 bg-orchid/10 px-1 text-[0.68em] text-orchid"
                    >
                      {t.slice(1, -1)}
                    </span>
                  ) : (
                    <span key={i}>{t}</span>
                  ),
                )}
                {phase === 3 && <span className="caret ml-0.5 inline-block h-[1em] w-[0.45em] translate-y-[0.15em] bg-orchid/80" />}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
