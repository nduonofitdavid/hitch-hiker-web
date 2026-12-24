import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { motion, useReducedMotion } from "motion/react";

import PwaCard from "./pwaCard";

const button =
  "h-9 rounded-[10px] px-5 text-[13px] font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:opacity-60";

const ReloadPrompt = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  const [isUpdating, setIsUpdating] = useState(false);
  const reduceMotion = useReducedMotion();

  const update = () => {
    setIsUpdating(true);
    void updateServiceWorker(true);
  };

  return (
    <PwaCard
      show={needRefresh}
      position="bottom"
      message="Hello, a new version of the app is available."
      icon={
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-7 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={reduceMotion ? undefined : { rotate: 360 }}
          // One turn when it appears, then keeps spinning while updating.
          transition={
            isUpdating
              ? { duration: 1, repeat: Infinity, ease: "linear" }
              : { duration: 0.7, ease: "easeOut" }
          }
        >
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5" />
        </motion.svg>
      }
      actions={(theme) => (
        <>
          <button
            type="button"
            onClick={update}
            disabled={isUpdating}
            className={`${button} bg-[#173a63] text-white hover:brightness-125`}
          >
            {isUpdating ? "Updating…" : "Update"}
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            className={`${button} ${theme === "light" ? "bg-black/10 hover:bg-black/15" : "bg-white/25 hover:bg-white/30"}`}
          >
            Later
          </button>
        </>
      )}
    />
  );
};

export default ReloadPrompt;
