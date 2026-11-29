import { LoaderCircle, MapPinned, RotateCcw } from "lucide-react";

type RequestStateProps = {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  title?: string;
  description?: string;
  onRetry?: () => void;
};

const RequestState = ({ loading, error, empty, title = "Nothing here yet", description, onRetry }: RequestStateProps) => {
  if (!loading && !error && !empty) return null;
  return <div className="flex min-h-[180px] flex-col items-center justify-center px-7 py-9 text-center" role={error ? "alert" : loading ? "status" : undefined}>
    {loading ? <><LoaderCircle size={22} className="animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" /><p className="mt-3 text-sm text-secondary-text">Loading…</p></> : error ? <><p className="max-w-xs text-sm leading-relaxed text-secondary-text">{error}</p>{onRetry && <button className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline" onClick={onRetry}><RotateCcw size={15} aria-hidden="true" />Try again</button>}</> : <><MapPinned size={28} strokeWidth={1.4} className="mb-4 text-input-outline" aria-hidden="true" /><h2 className="text-base font-semibold tracking-[-0.02em]">{title}</h2>{description && <p className="mt-2 max-w-xs text-sm leading-relaxed text-secondary-text">{description}</p>}</>}
  </div>;
};

export default RequestState;
