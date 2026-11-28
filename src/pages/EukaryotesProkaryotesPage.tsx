import { Link } from 'react-router-dom';
import { Box, Check, Dna } from 'lucide-react';
import { EUKARYOTE_VS_PROKARYOTE } from '@/data/topics';

export function EukaryotesProkaryotesPage() {
  const { intro, eukaryotes, prokaryotes, comparisonTable } = EUKARYOTE_VS_PROKARYOTE;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
          <Dna className="h-3.5 w-3.5" />
          <span>Classificação Celular</span>
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Células Eucariontes e Procariontes
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">{intro}</p>
      </div>

      {/* Side-by-side Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="flex flex-col justify-between rounded-2xl border border-cyan-500/25 bg-slate-900/60 p-6">
          <div>
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
              {eukaryotes.badge}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              {eukaryotes.title}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              {eukaryotes.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            <Link
              to="/explorar?celula=animal"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Ver Célula Animal em 3D</span>
            </Link>
            <Link
              to="/explorar?celula=plant"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Ver Célula Vegetal em 3D</span>
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-amber-500/25 bg-slate-900/60 p-6">
          <div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              {prokaryotes.badge}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              {prokaryotes.title}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              {prokaryotes.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <Link
              to="/explorar?celula=prokaryote"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Ver Célula Procarionte em 3D</span>
            </Link>
          </div>
        </article>
      </div>

      {/* Comparison Table */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-white">
          Quadro Comparativo
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/50">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-4 font-semibold">Característica</th>
                <th className="px-5 py-4 font-semibold text-cyan-300">Eucariontes</th>
                <th className="px-5 py-4 font-semibold text-amber-300">Procariontes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-300">
              {comparisonTable.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-4 font-semibold text-white">{row.feature}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                      <span>{row.eukaryote}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4">{row.prokaryote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
