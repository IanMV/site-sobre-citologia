import { useState } from 'react';
import { ChevronLeft, ChevronRight, GitBranch } from 'lucide-react';
import { CELL_DIVISION, type DivisionPhase } from '@/data/topics';

function PhaseStepper({
  title,
  badge,
  description,
  phases,
  accentClass,
}: {
  title: string;
  badge: string;
  description: string;
  phases: DivisionPhase[];
  accentClass: string;
}) {
  const [index, setIndex] = useState(0);
  const current = phases[index];

  const prev = () => setIndex((i) => (i === 0 ? phases.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === phases.length - 1 ? 0 : i + 1));

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${accentClass}`}>
          {badge}
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{description}</p>

      {/* Step Pills */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {phases.map((phase, idx) => (
          <button
            key={phase.title}
            type="button"
            onClick={() => setIndex(idx)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              idx === index
                ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md shadow-cyan-500/20'
                : 'bg-slate-950/70 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {phase.step}. {phase.title}
          </button>
        ))}
      </div>

      {/* Active Phase Card */}
      <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/70 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Etapa {current.step} de {phases.length}
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-white">
              {current.title}
            </h3>
            <p className="text-xs text-slate-400">{current.summary}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={prev}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition-colors hover:bg-white/10"
              aria-label="Etapa anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition-colors hover:bg-white/10"
              aria-label="Próxima etapa"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {current.description}
        </p>
      </div>
    </section>
  );
}

export function CellDivisionPage() {
  const [activeInterphase, setActiveInterphase] = useState(
    CELL_DIVISION.interphasePhases[0].id,
  );

  const selectedInterphase =
    CELL_DIVISION.interphasePhases.find((p) => p.id === activeInterphase) ??
    CELL_DIVISION.interphasePhases[0];

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <GitBranch className="h-3.5 w-3.5" />
          <span>Ciclo e Reprodução Celular</span>
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Divisão Celular
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          {CELL_DIVISION.intro}
        </p>
      </div>

      {/* Interphase Section */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="font-display text-2xl font-bold text-white">
          Ciclo Celular — Interfase (95% do ciclo)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {CELL_DIVISION.interphaseIntro}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {CELL_DIVISION.interphasePhases.map((phase) => {
            const active = phase.id === activeInterphase;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setActiveInterphase(phase.id)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-slate-950/60 text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <div className="font-display text-base font-bold">{phase.label}</div>
                <div className="text-xs text-slate-400">{phase.subtitle}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-300">
          <strong className="text-cyan-300">{selectedInterphase.label}: </strong>
          {selectedInterphase.description}
        </div>
      </section>

      {/* Mitosis & Meiosis Interactive Steppers */}
      <PhaseStepper
        title={CELL_DIVISION.mitosis.title}
        badge={CELL_DIVISION.mitosis.badge}
        description={CELL_DIVISION.mitosis.description}
        phases={CELL_DIVISION.mitosis.phases}
        accentClass="bg-cyan-500/15 text-cyan-300"
      />

      <PhaseStepper
        title={CELL_DIVISION.meiosis.title}
        badge={CELL_DIVISION.meiosis.badge}
        description={CELL_DIVISION.meiosis.description}
        phases={CELL_DIVISION.meiosis.phases}
        accentClass="bg-violet-500/15 text-violet-300"
      />
    </div>
  );
}
