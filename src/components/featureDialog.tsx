import { useEffect, useRef } from "react";
import { ArrowRight, X } from "lucide-react";

const features = {
  planner: {
    title: "A better way around Abuja.",
    description: "The trip planner is coming next. It will help you find public transport routes, compare estimated fares, and see where to board.",
  },
  contribute: {
    title: "You know your city best.",
    description: "Community route updates are coming soon. You’ll be able to suggest a new stop, report a route change, and help others get around Abuja.",
  },
  privacy: {
    title: "Your privacy matters.",
    description: "Your name and email identify your account. A full privacy policy covering accounts and location features is on the way.",
  },
};

export type Feature = keyof typeof features | "signin" | "signup";

const FeatureDialog = ({ feature, onClose }: { feature: keyof typeof features | null; onClose: () => void }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (feature) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [feature]);

  const content = feature ? features[feature] : null;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_48px)] w-[calc(100%_-_32px)] max-w-[480px] overflow-y-auto rounded-[14px] border border-divider bg-page p-0 text-main-text shadow-[0_20px_80px_#192b3426] backdrop:bg-main-text/40"
      aria-labelledby="feature-title"
      aria-describedby="feature-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {content && <div className="px-8 pt-[42px] pb-8">
        <button className="absolute top-[7px] right-[7px] grid size-11 place-items-center rounded-full text-secondary-text hover:bg-selected-item" aria-label="Close dialog" onClick={onClose} autoFocus>
          <X size={22} aria-hidden="true" />
        </button>
        <span className="eyebrow">On the way</span>
        <h2 className="mt-3.5 max-w-[330px] text-[32px] leading-[1.1] font-semibold tracking-[-0.04em]" id="feature-title">{content.title}</h2>
        <p className="mt-5 mb-[26px] text-base leading-[1.6] text-secondary-text" id="feature-description">{content.description}</p>
        <button className="button-primary" onClick={onClose}>
          Back to exploring <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>}
    </dialog>
  );
};

export default FeatureDialog;
