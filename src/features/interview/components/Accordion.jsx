import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";

// Smooth-height accordion row. Parent controls which row is open.
export default function Accordion({ open, onToggle, badge, title, meta, done, children }) {
  return (
    <div className={"acc" + (open ? " open" : "") + (done ? " done" : "")}>
      <button className="acc-head" aria-expanded={open} onClick={onToggle}>
        <span className="acc-badge">{badge}</span>
        <span className="acc-title">{title}</span>
        {meta}
        <ChevronDown className="chev" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="acc-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="acc-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
