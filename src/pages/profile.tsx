import { UserRound } from "lucide-react";
import useAuth from "../hooks/useAuth";

const Profile = () => {
  const { user } = useAuth();

  return (
    <section className="h-full overflow-y-auto px-5 py-7 tablet:px-10 tablet:py-10" aria-labelledby="settings-title">
      <div className="max-w-[680px]">
      <span className="eyebrow">Your account</span>
      <h1 id="settings-title" className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Settings</h1>
      <p className="mt-3 text-secondary-text">The details that make this account yours.</p>
      <div className="mt-10 overflow-hidden rounded-2xl border border-divider bg-surface">
        <div className="flex items-center gap-4 border-b border-divider p-6 tablet:px-8">
          <span className="grid size-12 place-items-center rounded-full bg-selected-item text-primary"><UserRound size={24} strokeWidth={1.5} aria-hidden="true" /></span>
          <h2 className="text-base font-semibold">Profile details</h2>
        </div>
        <dl className="divide-y divide-divider px-6 tablet:px-8">
          <div className="py-5"><dt className="text-xs text-secondary-text">Full name</dt><dd className="mt-1.5 text-sm font-medium break-words">{user?.full_name || "Not provided"}</dd></div>
          <div className="py-5"><dt className="text-xs text-secondary-text">Email address</dt><dd className="mt-1.5 text-sm font-medium break-words">{user?.email}</dd></div>
        </dl>
      </div>
      </div>
    </section>
  );
};

export default Profile;
