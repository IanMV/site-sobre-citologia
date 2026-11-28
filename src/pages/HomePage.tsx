import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Dna,
  GitBranch,
  Layers,
  Microscope,
  Sparkles,
} from 'lucide-react';
import { CELL_METADATA } from '@/data/organelles';
import type { CellType } from '@/types/cytology';

const MODULES = [
  {
    to: '/explorar',
    title: 'Organelas Celulares em 3D',
    description:
      'As organelas funcionam como os órgãos da célula. Gire, dê zoom e clique em cada estrutura para estudar suas funções, vídeos e curiosidades.',
    icon: Box,
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300',
  },
  {
    to: '/eucariontes-procariontes',
    title: 'Eucariontes e Procariontes',
    description:
      'Entenda os dois grandes grupos celulares, suas diferenças estruturais, a presença de carioteca, plasmídeos e organização genética.',
    icon: Dna,
    accent: 'from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-300',
  },
  {
    to: '/juncoes-celulares',
    title: 'Junções Celulares',
    description:
      'Descubra como desmossomos, junções aderentes e comunicantes conectam células em tecidos e permitem troca rápida de sinais.',
    icon: Layers,
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
  },
  {
    to: '/divisao-celular',
    title: 'Divisão Celular',
    description:
      'Acompanhe passo a passo a interfase, a mitose e as oito etapas da meiose que garantem crescimento, regeneração e diversidade genética.',
    icon: GitBranch,
    accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
  },
];

const QUICK_CELLS: CellType[] = ['animal', 'plant', 'prokaryote'];

export function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center">
        <div className="h-[420px] w-[760px] rounded-full bg-gradient-to-r from-cyan-500/15 via-violet-500/15 to-emerald-500/15 blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Atlas Interativo de Biologia Celular</span>
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Explore o universo microscópico da{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Citologia em 3D
            </span>
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            A citologia estuda as células — as menores unidades funcionais da vida.
            Navegue por modelos tridimensionais interativos, clique ou toque em cada
            organela e aprofunde seus estudos com conteúdos revisados e diretos.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explorar"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cyan-500/25 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Box className="h-4 w-4" />
              <span>Abrir Mapa 3D Interativo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/eucariontes-procariontes"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
            >
              <BookOpen className="h-4 w-4" />
              <span>Começar pela Teoria</span>
            </Link>
          </div>
        </div>

        {/* 3 Cell Model Quick Launchers */}
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {QUICK_CELLS.map((type) => {
            const meta = CELL_METADATA[type];
            return (
              <Link
                key={type}
                to={`/explorar?celula=${type}`}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-5 transition-all hover:-translate-y-1 hover:border-white/25 hover:bg-slate-900/90"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-xs font-medium text-slate-200"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meta.accentColor }}
                    />
                    {meta.domain}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-cyan-300" />
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-white">
                  {meta.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {meta.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* What is Cytology */}
      <section className="border-y border-white/10 bg-slate-900/40 py-14">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
            <Microscope className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              O que é Citologia?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
              A citologia, ou biologia celular, é o ramo da Biologia que estuda as
              células, suas estruturas e funções. Somos formados por trilhões delas,
              com diferentes formas e especializações — renovando-se, dividindo-se e
              comunicando-se continuamente para manter o organismo vivo.
            </p>
          </div>
        </div>
      </section>

      {/* Content Modules Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Trilhas de Estudo
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Todo o conteúdo teórico integrado ao explorador tridimensional.
            </p>
          </div>
          <Link
            to="/referencias"
            className="text-xs font-medium text-cyan-300 hover:underline"
          >
            Ver referências bibliográficas →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/50 p-6 transition-all hover:border-white/20 hover:bg-slate-900/80"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${mod.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  <span>Explorar módulo</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
