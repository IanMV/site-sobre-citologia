import { useState } from 'react';
import { Layers } from 'lucide-react';
import { CELL_JUNCTIONS } from '@/data/topics';

export function CellJunctionsPage() {
  const [selectedId, setSelectedId] = useState(CELL_JUNCTIONS.items[0].id);
  const current =
    CELL_JUNCTIONS.items.find((item) => item.id === selectedId) ??
    CELL_JUNCTIONS.items[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <Layers className="h-3.5 w-3.5" />
          <span>Tecidos e Comunicação</span>
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Junções Celulares
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          {CELL_JUNCTIONS.intro}
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {CELL_JUNCTIONS.items.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-white/30 bg-slate-900 text-white shadow-lg'
                  : 'border-white/10 bg-slate-900/40 text-slate-400 hover:bg-slate-900/70 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.accentColor }}
                />
                <span className="font-display text-base font-bold">{item.name}</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">{item.role}</p>
            </button>
          );
        })}
      </div>

      {/* Detailed View */}
      <article className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{ backgroundColor: current.accentColor }}
          />
          <h2 className="font-display text-2xl font-bold text-white">
            {current.name}
          </h2>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
          {current.description}
        </p>

        <dl className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-950/60 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Proteínas-Chave
            </dt>
            <dd className="mt-1 text-sm font-medium text-white">{current.proteins}</dd>
          </div>
          <div className="rounded-xl bg-slate-950/60 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Conexão Interna
            </dt>
            <dd className="mt-1 text-sm font-medium text-white">
              {current.cytoskeleton}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-950/60 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Onde Ocorrem
            </dt>
            <dd className="mt-1 text-sm font-medium text-white">{current.tissues}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
