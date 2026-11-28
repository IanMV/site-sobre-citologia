import { Link } from 'react-router-dom';
import { Microscope } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/90 py-10 text-sm text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <Microscope className="h-5 w-5 text-cyan-400" />
          <span className="font-display font-semibold text-slate-200">
            Citologia 3D
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-xs text-slate-500">
            Atlas educacional interativo de biologia celular
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <Link to="/explorar" className="hover:text-cyan-300">
            Mapa 3D
          </Link>
          <Link to="/eucariontes-procariontes" className="hover:text-cyan-300">
            Eucariontes & Procariontes
          </Link>
          <Link to="/divisao-celular" className="hover:text-cyan-300">
            Divisão Celular
          </Link>
          <Link to="/juncoes-celulares" className="hover:text-cyan-300">
            Junções Celulares
          </Link>
          <Link to="/referencias" className="hover:text-cyan-300">
            Referências
          </Link>
        </div>
      </div>
    </footer>
  );
}
