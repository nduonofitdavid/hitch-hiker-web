import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const faqs = [
  {
    question: "Which cities does Hitch Hiker cover?",
    answer:
      "Hitch Hiker currently works in Abuja, where we are expanding coverage across the city. Other Nigerian cities will follow.",
  },
  {
    question: "How accurate are the directions?",
    answer:
      "Directions are only as accurate as our data, and we work to keep that data as fresh as we can. Treat the routes, lines and directions you see as a guide, and use your own judgement when you travel.",
  },
  {
    question: "How can I contribute?",
    answer:
      "You can share your transport knowledge by registering as a contributor when you create your account.",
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
      className="relative bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div
          className="
            grid grid-cols-1 gap-y-10
            border-t border-black/10
            pt-[clamp(48px,7vw,96px)] pb-[clamp(72px,11vw,152px)]
            lg:grid-cols-12 lg:gap-x-8
          "
        >
          <h2
            id="faq-heading"
            className="
              text-[clamp(1.75rem,1rem+2.4vw,2.75rem)]
              font-semibold leading-[1.1] tracking-[-0.04em]
              lg:col-span-4
            "
          >
            Frequently asked questions
          </h2>

          <div className="lg:col-span-7 lg:col-start-6">
            {faqs.map((item, index) => {
              const isOpen = openIndex === index;
              const questionId = `${baseId}-question-${index}`;
              const answerId = `${baseId}-answer-${index}`;

              return (
                <div key={item.question} className="border-b border-black/10">
                  <h3>
                    <button
                      id={questionId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? answerId : undefined}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="
                        flex w-full items-center justify-between gap-6
                        py-6 text-left
                        text-[clamp(1.0625rem,0.98rem+0.4vw,1.3125rem)]
                        font-medium leading-snug tracking-[-0.02em]
                        focus-visible:outline-2 focus-visible:outline-offset-2
                        focus-visible:outline-black
                      "
                    >
                      <span>{item.question}</span>

                      {/* Plus that turns into a minus */}
                      <span
                        aria-hidden="true"
                        className="relative h-4 w-4 shrink-0"
                      >
                        <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-black" />
                        <span
                          className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-black transition-transform duration-300 motion-reduce:transition-none ${
                            isOpen ? "rotate-90" : ""
                          }`}
                        />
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
                        <p className="max-w-[38rem] pb-6 text-[clamp(0.9375rem,0.9rem+0.2vw,1.0625rem)] leading-[1.7] text-black/60">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
