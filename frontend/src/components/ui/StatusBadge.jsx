import { motion } from 'framer-motion';
import { THREAT_COLORS } from '../../utils/constants';

export default function StatusBadge({ level = 'low', label, pulse = false }) {
  const c = THREAT_COLORS[level] || THREAT_COLORS.low;
  return (
    <motion.span
      animate={pulse ? { opacity: [1, 0.6, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${c.bg} ${c.text} ${c.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.text.replace('text-', 'bg-')}`} />
      {label ?? level}
    </motion.span>
  );
}
