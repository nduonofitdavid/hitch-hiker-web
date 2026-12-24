import { ArrowLeft, MapPinOff } from "lucide-react";
import { Link } from "react-router";
import RouteIllustration from "../components/routeIllustration";
import useAuth from "../hooks/useAuth";

const NotFound = ({ embedded = false }: { embedded?: boolean }) => {
  const { user } = useAuth();

  return (
    <section className={embedded ? "h-full overflow-y-auto px-5 py-8 tablet:px-10" : "min-h-dvh px-5 pt-28 pb-12 tablet:px-10"} aria-labelledby="notfound-title">
      <div className={`mx-auto grid w-full max-w-[1100px] items-center gap-8 tablet:grid-cols-2 tablet:gap-10 ${embedded ? "min-h-full" : "min-h-[calc(100dvh-10rem)]"}`}>
        <div className="max-w-[440px] py-3">
          <span className="eyebrow"><MapPinOff size={15} strokeWidth={1.7} aria-hidden="true" />404 · Page not found</span>
          <h1 id="notfound-title" className="mt-5 text-[34px] leading-[1.1] font-semibold tracking-[-0.05em] desktop:text-[46px]">We couldn’t find this page.</h1>
          <p className="mt-5 max-w-[390px] text-sm leading-7 text-secondary-text">The page may have moved, or the address may be incomplete. Your next journey can still start from home.</p>
          <Link to={user ? "/dashboard" : "/"} className="button-primary mt-7 min-h-12 gap-3 px-5 py-3 text-sm"><ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />Back to home</Link>
        </div>
        <div className="w-full self-center"><RouteIllustration /></div>
      </div>
    </section>
  );
};

export default NotFound;
