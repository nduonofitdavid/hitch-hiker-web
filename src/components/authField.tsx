import type { ComponentProps, ReactNode } from "react";

type AuthFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  /** A control at the right edge, such as the show password button. */
  action?: ReactNode;
};

/* A tinted field with its label inside. The whole box is the label, so tapping anywhere focuses it. */
const AuthField = ({ id, label, action, className = "", ...input }: AuthFieldProps) => (
  <div className="relative">
    <label
      htmlFor={id}
      className="flex cursor-text flex-col gap-[3px] rounded-2xl border-2 border-transparent bg-tint px-4 pt-[11px] pb-3 focus-within:border-hitch focus-within:bg-white has-disabled:cursor-not-allowed has-disabled:opacity-60"
    >
      <span className="text-[13px] leading-[1.4] font-semibold">{label}</span>
      <input
        id={id}
        className={`w-full bg-transparent p-0 text-base leading-[1.4] font-medium outline-none placeholder:font-body! placeholder:text-base! placeholder:font-medium! placeholder:text-midnight/62! focus-visible:outline-none ${action ? "pr-11" : ""} ${className}`}
        {...input}
      />
    </label>
    {action}
  </div>
);

export default AuthField;
