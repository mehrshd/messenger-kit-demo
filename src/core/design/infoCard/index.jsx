
import { motion } from "framer-motion";

function InfoCard({ icon, label, value, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25 }}
      className="flex min-w-0 items-center gap-4 py-4"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.045] text-white/45">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-white/30">
          {label}
        </p>

        <p
          className={`mt-1 truncate ${
            value === "No username selected"
              ? "text-[13px] font-medium text-white/25"
              : "text-sm font-semibold text-white/75"
          }`}
        >
          {value}
        </p>
      </div>
    </motion.div>
  );
}

function InfoRow({ icon, label, value, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.25 }}
      className="flex min-w-0 items-center gap-4 py-4"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.045] text-white/45">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-white/30">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-semibold text-white/75">
          {value}
        </p>
      </div>
    </motion.div>
  );
}

export { InfoCard, InfoRow };
