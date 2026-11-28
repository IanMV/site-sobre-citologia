export function JunctionDiagramSVG({ id }: { id: string }) {
  return (
    <div className="my-3 overflow-hidden border border-white/10 bg-[#02050f] p-2">
      <svg
        viewBox="0 0 360 110"
        className="h-24 w-full"
        fill="none"
        role="img"
        aria-label={`Diagrama técnico de ${id}`}
      >
        {/* Subtle blueprint grid */}
        <defs>
          <pattern id={`bp-${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" stroke="rgba(102,153,255,0.12)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="360" height="110" fill={`url(#bp-${id})`} />

        {/* Left & Right Adjacent Plasma Membranes */}
        <line x1="158" y1="8" x2="158" y2="102" stroke="#99ccff" strokeWidth="2" />
        <line x1="164" y1="8" x2="164" y2="102" stroke="rgba(153,204,255,0.45)" strokeWidth="1" />
        <line x1="196" y1="8" x2="196" y2="102" stroke="rgba(153,204,255,0.45)" strokeWidth="1" />
        <line x1="202" y1="8" x2="202" y2="102" stroke="#99ccff" strokeWidth="2" />

        <text x="14" y="20" fill="rgba(153,204,255,0.6)" fontSize="8" fontFamily="monospace">
          CÉLULA A
        </text>
        <text x="296" y="20" fill="rgba(153,204,255,0.6)" fontSize="8" fontFamily="monospace">
          CÉLULA B
        </text>

        {id === 'desmossomos' && (
          <>
            {/* Dense Disc Plaques */}
            <rect x="142" y="34" width="14" height="42" rx="3" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.2" />
            <rect x="204" y="34" width="14" height="42" rx="3" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.2" />
            {/* Cadherins interlocking across intercellular space */}
            {[42, 50, 58, 66].map((y) => (
              <g key={y}>
                <line x1="156" y1={y} x2="204" y2={y} stroke="#ffffff" strokeWidth="1.4" />
                <circle cx="180" cy={y} r="2.2" fill="#99ccff" />
              </g>
            ))}
            {/* Intermediate Filaments radiating into cytoplasm */}
            {[38, 48, 62, 72].map((y, idx) => (
              <g key={y}>
                <path
                  d={`M142 ${y} Q105 ${y + (idx % 2 === 0 ? -12 : 12)} 64 ${y + (idx - 1.5) * 8}`}
                  stroke="#99ccff"
                  strokeWidth="1.2"
                />
                <path
                  d={`M218 ${y} Q255 ${y + (idx % 2 === 0 ? -12 : 12)} 296 ${y + (idx - 1.5) * 8}`}
                  stroke="#99ccff"
                  strokeWidth="1.2"
                />
              </g>
            ))}
            <text x="14" y="98" fill="#99ccff" fontSize="8" fontFamily="monospace">
              FILAMENTOS INTERMEDIÁRIOS + CADERINAS
            </text>
          </>
        )}

        {id === 'aderentes' && (
          <>
            {/* Continuous Cadherin Belt */}
            <rect x="146" y="26" width="10" height="58" fill="#2563eb" stroke="#99ccff" strokeWidth="1" />
            <rect x="204" y="26" width="10" height="58" fill="#2563eb" stroke="#99ccff" strokeWidth="1" />
            {[34, 46, 58, 70, 80].map((y) => (
              <line key={y} x1="156" y1={y} x2="204" y2={y} stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 2" />
            ))}
            {/* Parallel Actin Microfilament Belt */}
            {[34, 44, 54, 64, 74].map((y) => (
              <g key={y}>
                <line x1="72" y1={y} x2="146" y2={y} stroke="#6699ff" strokeWidth="1.1" />
                <line x1="214" y1={y} x2="288" y2={y} stroke="#6699ff" strokeWidth="1.1" />
              </g>
            ))}
            <text x="14" y="98" fill="#99ccff" fontSize="8" fontFamily="monospace">
              CINTURÃO DE ACTINA + CADERINAS
            </text>
          </>
        )}

        {id === 'comunicantes' && (
          <>
            {/* Connexin Pore Channels spanning both membranes */}
            {[34, 56, 78].map((y) => (
              <g key={y}>
                <rect x="150" y={y - 6} width="60" height="12" rx="4" fill="#0f172a" stroke="#ffffff" strokeWidth="1.2" />
                <line x1="142" y1={y} x2="218" y2={y} stroke="#99ccff" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="132" cy={y} r="2.2" fill="#ffffff" />
                <circle cx="228" cy={y} r="2.2" fill="#99ccff" />
              </g>
            ))}
            <text x="14" y="98" fill="#99ccff" fontSize="8" fontFamily="monospace">
              CANAIS DE CONEXINAS // PASSAGEM DIRETA DE ÍONS
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
