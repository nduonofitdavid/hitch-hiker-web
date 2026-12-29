import { useState } from "react";
import { KeyRound, Pencil } from "lucide-react";
import { useLocation } from "react-router";
import { getAvatar } from "../common/avatar";
import useAuth from "../hooks/useAuth";
import FullNameForm from "../components/fullNameForm";
import PasswordRecovery from "../components/passwordRecovery";
import AppearanceSettings from "../components/appearanceSettings";

const Profile = () => {
  const { user } = useAuth();
  const { initials, colorClassName } = getAvatar(user?.full_name, user?.email);
  const location = useLocation();
  const [isEditingName, setIsEditingName] = useState(false);
  const [dismissedNameRequest, setDismissedNameRequest] = useState<string | null>(null);
  const isMissingName = !user?.full_name?.trim();
  const showNameForm = isMissingName && (isEditingName || (location.state?.openFullName && dismissedNameRequest !== location.key));
  const closeNameForm = () => {
    setIsEditingName(false);
    setDismissedNameRequest(location.key);
  };

  return (
    <section className="h-full overflow-y-auto px-5 pt-7 pb-28 tablet:py-10 tablet:pr-10 tablet:pl-[140px]" aria-labelledby="settings-title">
      <div className="mx-auto max-w-[1120px]">
        <span className="eyebrow">Your account</span>
        <h1 id="settings-title" className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Settings</h1>
        <p className="mt-3 text-secondary-text">The details that make this account yours.</p>
        <div className="mt-8 grid items-start gap-5 min-[1000px]:grid-cols-2">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-divider bg-surface" aria-labelledby="profile-details-title">
            <div className="flex items-center gap-4 border-b border-divider p-5 tablet:p-6">
              <span className={`grid size-12 shrink-0 place-items-center rounded-full text-sm font-semibold ${colorClassName}`} aria-hidden="true">{initials}</span>
              <div className="min-w-0"><h2 id="profile-details-title" className="text-base font-semibold">Profile details</h2><p className="mt-1 text-xs leading-relaxed text-secondary-text">Your account name and email address.</p></div>
            </div>
            <dl className="divide-y divide-divider px-5 tablet:px-6">
              <div className="py-5">
                <dt className="text-xs text-secondary-text">Full name</dt>
                <dd className="mt-1.5 text-sm">
                  {showNameForm ? <FullNameForm onClose={closeNameForm} /> : <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 font-medium break-words">{user?.full_name || "Not provided"}</span>
                    {isMissingName && <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg text-primary transition-colors hover:bg-page" aria-label="Add your full name" title="Add your full name" onClick={() => setIsEditingName(true)}><Pencil size={17} strokeWidth={1.7} aria-hidden="true" /></button>}
                  </div>}
                </dd>
              </div>
              <div className="py-5"><dt className="text-xs text-secondary-text">Email address</dt><dd className="mt-1.5 text-sm font-medium break-words">{user?.email}</dd></div>
            </dl>
          </section>
          <AppearanceSettings />
          <section className="min-w-0 overflow-hidden rounded-2xl border border-divider bg-surface" aria-labelledby="password-settings-title">
            <div className="flex items-center gap-4 border-b border-divider p-5 tablet:p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-warm-soft text-accent-warm"><KeyRound size={23} strokeWidth={1.5} aria-hidden="true" /></span>
              <div className="min-w-0"><h2 id="password-settings-title" className="text-base font-semibold">Password</h2><p className="mt-1 text-xs leading-relaxed text-secondary-text">Change your password using a secure email link.</p></div>
            </div>
            <div className="p-5 tablet:p-6">
              <p className="mb-5 text-sm leading-relaxed text-secondary-text">We’ll send a reset link to your account email. After you choose a new password, sign in again on your devices.</p>
              <PasswordRecovery initialEmail={user?.email} />
            </div>
          </section>
        </div>
      </div>
    </section>
  );
};

export default Profile;
