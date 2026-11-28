import { motion } from 'framer-motion';

interface ForensicSelectionBlockProps {
  name: string;
  color: string;
}

export function ForensicSelectionBlock({
  name,
  color,
}: ForensicSelectionBlockProps) {
  return (
    <motion.div
      initial={{ scale: 1.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 1.3, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="relative flex h-36 w-36 items-center justify-center select-none sm:h-48 sm:w-48"
    >
      {/* Main Crisp White Forensic Bounding Square */}
      <div
        className="relative h-full w-full border-[1.5px] border-white/95"
        style={{
          boxShadow: `0 0 28px rgba(255, 255, 255, 0.16), inset 0 0 18px ${color}22`,
        }}
      >
        {/* Top-left overlapping corner square (signature 1.jpg block) */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.06, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -left-3.5 -top-3.5 h-7 w-7 border-[1.5px] border-white bg-[#05060a]/30 sm:h-8 sm:w-8"
        />

        {/* Bottom-right overlapping corner square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.12, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -bottom-3 -right-3 h-6 w-6 border-[1.5px] border-white bg-[#05060a]/30 sm:h-7 sm:w-7"
        />

        {/* Mid-right edge mini square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.16, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 border border-white/95 bg-[#05060a]/40"
        />

        {/* Mid-left lower edge mini square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -left-1.5 bottom-5 h-3 w-3 border border-white/85 bg-[#05060a]/40"
        />

        {/* Internal Eccentric Concentric Target Rings & Diagonal Vector Line (1.jpg SVG) */}
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none h-full w-full overflow-visible"
          fill="none"
        >
          {/* Diagonal vector line crossing through the target */}
          <motion.line
            x1="0"
            y1="0"
            x2="200"
            y2="200"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.38, delay: 0.08, ease: 'easeOut' }}
          />

          {/* Outer concentric targeting circle */}
          <motion.circle
            cx="100"
            cy="100"
            r="38"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.25"
            initial={{ scale: 1.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            style={{ transformOrigin: '100px 100px' }}
          />

          {/* Slightly offset inner targeting circle (matches 1.jpg optical reticle) */}
          <motion.circle
            cx="108"
            cy="92"
            r="16"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.32, delay: 0.16 }}
            style={{ transformOrigin: '108px 92px' }}
          />

          {/* Outgoing diagonal investigation leader line (top-right) */}
          <motion.polyline
            points="200,0 236,-28 272,-28"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.22 }}
          />
        </svg>

        {/* Top-left Hex Code Telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="absolute -top-5 left-6 flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/90"
        >
          <span
            className="h-1.5 w-1.5 animate-pulse"
            style={{ backgroundColor: color }}
          />
          <span>{color.toUpperCase()}</span>
        </motion.div>

        {/* Bottom Centered Organelle Lock-On Label */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#05060a]/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#c4f000] backdrop-blur-sm"
        >
          {name}
        </motion.div>
      </div>
    </motion.div>
  );
}
