import { BookOpen, ExternalLink } from 'lucide-react';
import { REFERENCES } from '@/data/topics';

const CATEGORIES = [
  'Geral',
  'Eucariontes e Procariontes',
  'Organelas',
  'Processos Celulares',
] as const;

export function ReferencesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Bibliografia</span>
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Referências Bibliográficas
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          Links de artigos, portais educacionais e livros utilizados como base para a
          pesquisa e revisão dos conteúdos de citologia deste site.
        </p>
      </div>

      <div className="mt-10 space-y-8">
        {CATEGORIES.map((category) => {
          const items = REFERENCES.filter((ref) => ref.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category}>
              <h2 className="mb-3 font-display text-lg font-bold text-white">
                {category}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {items.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/50 p-4 transition-all hover:border-cyan-400/40 hover:bg-slate-900"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-100 group-hover:text-cyan-200">
                        {ref.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{ref.source}</div>
                    </div>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-cyan-300" />
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
