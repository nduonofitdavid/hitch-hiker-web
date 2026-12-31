import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import Padi from "../brand/padi";

const faqs = [
  {
    question: "Which cities does Hitch Hiker cover?",
    answer:
      "Hitch Hiker currently works in Abuja, where we are expanding coverage across the city. Other Nigerian cities will follow.",
  },
  {
    question: "How accurate are the directions?",
    answer:
      "Routes and stops come from transport data collected locally and reviewed. Fares and travel times are estimates, so treat them as a guide.",
  },
  {
    question: "How can I contribute?",
    answer:
      "Create an account and register as a contributor when you sign up. Then share stops, routes, fares or corrections from your own journeys.",
  },
  {
    question: "Why do I need an account?",
    answer:
      "Your account keeps your trips and contributions together. If you sign in with Google, we use your name, email and Google account ID only to create your account, sign you in and contact you about it.",
  },
] as const;

const Faq = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      data-nav-theme="light"
      className="relative z-2 -mt-8 rounded-t-[32px] px-8 pt-[120px] pb-[72px] min-[521px]:-mt-11 bg-white min-[521px]:rounded-t-[44px] min-[521px]:pb-[120px] text-midnight"
    >
      <div className="landing-container grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-16">
        <div className="flex flex-col gap-7">
          <h2 id="faq-heading" className="landing-heading">
            Questions, answered.
          </h2>
          <Padi pose="think" eyes="confused" motion="scan" width={140} />
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const questionId = `${baseId}-question-${index}`;
            const answerId = `${baseId}-answer-${index}`;

            return (
              <div key={item.question} className="rounded-[20px] border border-midnight/16 px-5 min-[521px]:px-7">
                <h3>
                  <button
                    id={questionId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? answerId : undefined}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex min-h-16 min-[521px]:min-h-[76px] w-full items-center justify-between gap-4 text-left font-heading text-base leading-[1.35] min-[521px]:text-xl min-[521px]:leading-[1.21] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hitch"
                  >
                    {item.question}

                    {/* Plus that turns into a cross */}
                    <span
                      aria-hidden="true"
                      className={`grid size-[30px] shrink-0 min-[521px]:size-9 place-items-center rounded-full bg-hitch font-body text-xl leading-none min-[521px]:text-2xl min-[521px]:leading-none font-medium text-white transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={answerId}
                      key="answer"
                      role="region"
                      aria-labelledby={questionId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-[15px] leading-[1.6] min-[521px]:text-[17px] min-[521px]:leading-[1.6] text-midnight/80">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Faq;
