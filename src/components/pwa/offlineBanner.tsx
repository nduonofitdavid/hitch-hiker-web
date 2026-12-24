import { motion, useReducedMotion } from "motion/react";

import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import PwaCard from "./pwaCard";

const OfflineBanner = () => {
  const online = useOnlineStatus();
  const reduceMotion = useReducedMotion();

  return (
    <PwaCard
      show={!online}
      position="top"
      message="You seem to be offline. Reconnect to get recent data."
      icon={
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-9 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={reduceMotion ? undefined : { opacity: [1, 0.45, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M5 12.86a10 10 0 0 1 5.17-2.69M19 12.86a10 10 0 0 0-2-1.52M2 8.82a15 15 0 0 1 4.18-2.64M22 8.82a15 15 0 0 0-11.29-3.76M2 2l20 20" />
        </motion.svg>
      }
    />
  );
};

export default OfflineBanner;
