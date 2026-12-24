import { useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { assets } from "../../assets/assets";
import { useOverlayTheme, type OverlayTheme } from "../../hooks/useOverlayTheme";

type Props = {
  show: boolean;
  position: "top" | "bottom";
  icon: ReactNode;
  message: string;
  actions?: (theme: OverlayTheme) => ReactNode;
};

const PwaCard = ({ show, position, icon, message, actions }: Props) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const theme = useOverlayTheme(cardRef, show);
  const reduceMotion = useReducedMotion();

  const isLight = theme === "light";
  const hidden = {
    opacity: 0,
    y: reduceMotion ? 0 : position === "top" ? -16 : 16,
  };

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-[1000] flex justify-center px-4 ${
        position === "top"
          ? "top-[calc(12px+env(safe-area-inset-top))]"
          : "bottom-[calc(16px+env(safe-area-inset-bottom))]"
      }`}
    >
      <AnimatePresence>
        {show && (
          <motion.div
            ref={cardRef}
            role="status"
            initial={hidden}
            animate={{ opacity: 1, y: 0 }}
            exit={hidden}
            transition={{ duration: 0.25, ease: "easeOut" }}
            // Cards without buttons let taps pass through to the page below.
            className={`w-full max-w-[320px] rounded-[20px] border p-6 shadow-xl backdrop-blur-xl transition-colors duration-300 ${
              actions ? "pointer-events-auto" : ""
            } ${
              isLight
                ? "border-black/10 bg-white/70 text-black"
                : "border-white/10 bg-black/70 text-white"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={isLight ? assets.logoPlainBlack : assets.logoPlainWhite}
                  alt=""
                  className="h-auto w-10"
                />
                <span className="text-[13px] font-bold uppercase">
                  Hitch Hiker
                </span>
              </div>
              {icon}
            </div>

            <p className="mt-4 text-[13px] leading-relaxed">{message}</p>

            {actions && <div className="mt-4 flex gap-3">{actions(theme)}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PwaCard;
