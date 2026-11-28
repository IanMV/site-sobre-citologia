import { forwardRef } from 'react';
import { motion } from 'framer-motion';

interface ForensicSelectionBlockProps {
  name: string;
  color: string;
}

export const ForensicSelectionBlock = forwardRef<
  HTMLDivElement,
  ForensicSelectionBlockProps
>(function ForensicSelectionBlock({ name, color }, ref) {
  return (
    <motion.div
      ref={ref}
      initial={{ scale: 1.45, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 1.25, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{ width: 200, height: 200 }}
      className="relative flex items-center justify-center select-none"
    >
      {/* Main Crisp White Forensic Framing Square */}
      <div
        className="relative h-full w-full border-[1.5px] border-white/95"
        style={{
          boxShadow: `0 0 32px rgba(255, 255, 255, 0.16), inset 0 0 22px ${color}18`,
        }}
      >
        {/* Top-left overlapping corner square (1.jpg block) */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.06, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -left-4 -top-4 h-8 w-8 border-[1.5px] border-white bg-[#05060a]/30"
        />

        {/* Bottom-right overlapping corner square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.12, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -bottom-3.5 -right-3.5 h-7 w-7 border-[1.5px] border-white bg-[#05060a]/30"
        />

        {/* Mid-right edge mini square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.16, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 border border-white/95 bg-[#05060a]/40"
        />

        {/* Bottom-left edge mini square */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute -left-2 bottom-6 h-3.5 w-3.5 border border-white/85 bg-[#05060a]/40"
        />

        {/* Subtle diagonal vector & outgoing investigation line */}
        <svg
          viewBox="0 0 200 200"
          preserveAspectRatio="none"
          className="pointer-events-none h-full w-full overflow-visible"
          fill="none"
        >
          <motion.line
            x1="0"
            y1="0"
            x2="200"
            y2="200"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.08, ease: 'easeOut' }}
          />
          <motion.polyline
            points="200,0 232,-24 268,-24"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.18 }}
          />
        </svg>

        {/* Top-left Hex Code Telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="absolute -top-5 left-7 flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/90"
        >
          <span
            className="h-1.5 w-1.5 animate-pulse"
            style={{ backgroundColor: color }}
          />
          <span>{color.toUpperCase()}</span>
        </motion.div>

        {/* Bottom Centered Organelle Name */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#99ccff] backdrop-blur-sm"
        >
          ✦ {name}
        </motion.div>
      </div>
    </motion.div>
  );
});
