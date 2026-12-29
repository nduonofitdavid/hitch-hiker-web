import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useLocation } from "react-router";
import axios from "axios";
import { m, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, BusFront, Flag, LoaderCircle, MapPin, PencilLine, Route, Send } from "lucide-react";
import { addPlace, addRoute, addStop, contributionErrorMessage, contributorStatusFromError, getContributorStatus, listTransportModes, reportCatalogueIssue, requestArchival, requestContributorAccess, updatePlace } from "../common/contributions";
import ContributorAccessPanel from "../components/contributions/contributorAccessPanel";
import LocationFields, { Field } from "../components/contributions/locationFields";
import PlaceDetailsFields from "../components/contributions/placeDetailsFields";
import SubmissionFeedback from "../components/contributions/submissionFeedback";
import type { Feedback } from "../components/contributions/submissionFeedback";
import { fieldClass, uuidPattern } from "../components/contributions/formStyles";
import { useCatalogue } from "../hooks/useCatalogue";
import useAuth from "../hooks/useAuth";
import type { Place } from "../interfaces/transit";
import type { ContributionTarget, ContributorAccess, PlaceProposal, StopProposal, SubmissionReceipt, TransportMode } from "../interfaces/contributions";

type Section = "stop" | "route" | "place" | "report" | "manage";
type Draft = { name: string; latitude: string; longitude: string; place_type: string; description: string; targetId: string; start: string; end: string; time: string; price: string; reason: string; transport_mode: string[] };
type TextField = Exclude<keyof Draft, "transport_mode">;
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const sections = [
  { id: "stop", label: "Add stop", icon: BusFront },
  { id: "route", label: "Add route", icon: Route },
  { id: "place", label: "Add place", icon: MapPin },
  { id: "report", label: "Report an issue", icon: Flag },
  { id: "manage", label: "Manage submission", icon: PencilLine },
] as const;

const makeDraft = (place?: Place, reference = ""): Draft => ({ name: place?.name ?? "", latitude: place ? String(place.latitude) : "", longitude: place ? String(place.longitude) : "", place_type: place?.place_type ?? "", description: place?.description ?? "", targetId: reference, start: "", end: "", time: "", price: "", reason: "", transport_mode: [] });

const Contribute = () => {
  const { user } = useAuth();
  const location = useLocation();
  const state = location.state as { targetType?: ContributionTarget; targetId?: string } | null;
  const initialTarget = state?.targetType && ["stop", "route", "place"].includes(state.targetType) ? state.targetType : "stop";
  const initialId = typeof state?.targetId === "string" && new RegExp(`^${uuidPattern}$`).test(state.targetId) ? state.targetId : "";
  const { city, stops, places, placeTypes, loading, error: catalogueError, retry, hasMoreStops, hasMorePlaces, loadingMore, loadMoreStops, loadMorePlaces } = useCatalogue();
  const [section, setSection] = useState<Section>(initialId ? "report" : "stop");
  const [reportType, setReportType] = useState<ContributionTarget>(initialTarget);
  const [manageType, setManageType] = useState<ContributionTarget>("place");
  const [manageAction, setManageAction] = useState<"edit" | "archive">("edit");
  const [editPlaceId, setEditPlaceId] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState<"access" | "submission" | null>(null);
  const [access, setAccess] = useState<ContributorAccess>({ status: "checking" });
  const [accessRevision, setAccessRevision] = useState(0);
  const [modes, setModes] = useState<TransportMode[]>([]);
  const [modesLoading, setModesLoading] = useState(false);
  const [modesError, setModesError] = useState("");
  const [modesRevision, setModesRevision] = useState(0);
  const [step, setStep] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const requestRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);

  const selectedPlace = places.find((place) => place.id === editPlaceId);
  const targets = reportType === "place" ? places : stops;
  const needsLocation = section === "stop" || section === "place" || section === "manage" && manageAction === "edit";
  const needsAccess = section !== "report" && access.status !== "active";
  const draftKey = section === "manage" ? `manage-${manageAction}-${manageAction === "edit" ? editPlaceId || "reference" : manageType}` : section === "report" ? `report-${reportType}` : section;
  const defaultReference = section === "manage" && manageAction === "edit" ? editPlaceId : section === "report" && reportType === initialTarget ? initialId : "";
  const defaultDraft = makeDraft(section === "manage" && manageAction === "edit" ? selectedPlace : undefined, defaultReference);
  const draft = drafts[draftKey] ?? defaultDraft;
  const stepLabels = section === "route" ? ["Choose the stops", "Fare and travel details"] : section === "place" ? ["Name and location", "About the place"] : section === "manage" ? manageAction === "edit" ? ["Choose your submission", "Update its location", "Update its details"] : ["Choose your submission", "Reason for removal"] : [];
  const lastStep = Math.max(0, stepLabels.length - 1);
  const updateDraft = (changes: Partial<Draft>) => setDrafts((current) => ({ ...current, [draftKey]: { ...(current[draftKey] ?? defaultDraft), ...changes } }));
  const field = (name: TextField) => ({ name, value: draft[name], onChange: (event: ChangeEvent<Control>) => { event.currentTarget.setCustomValidity(""); updateDraft({ [name]: event.currentTarget.value }); } });
  const resetStep = () => { setStep(0); setFeedback(null); };
  const showStep = (nextStep: number, invalidControl?: Control) => {
    setStep(nextStep);
    requestAnimationFrame(() => {
      if (invalidControl) { invalidControl.focus({ preventScroll: true }); invalidControl.reportValidity(); }
      else stepTitleRef.current?.focus({ preventScroll: true });
      formRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    });
  };
  const validateStep = (index: number): boolean => {
    const panel = formRef.current?.querySelector<HTMLFieldSetElement>(`[data-step="${index}"]`);
    if (!panel) return true;
    const controls = Array.from(panel.querySelectorAll<Control>("input, select, textarea"));
    controls.forEach((control) => control.setCustomValidity(""));
    for (const control of controls) {
      const value = control.value.trim();
      if (control.name === "name" && !value) control.setCustomValidity("Enter a name for this stop or place.");
      if (control.name === "description" && (value.length < 50 || value.length > 256)) control.setCustomValidity("Describe the place in 50 to 256 characters.");
      if (control.name === "reason" && value.length < 15) control.setCustomValidity("Describe the change in at least 15 characters.");
      if (control.name === "end" && value && value === draft.start) control.setCustomValidity("Choose two different stops for this route.");
      if (control.name === "transport_mode" && !draft.transport_mode.length) control.setCustomValidity("Choose at least one travel mode.");
      if (!control.checkValidity()) { showStep(index, control); return false; }
    }
    return true;
  };
  const nextStep = () => { if (validateStep(step)) { setFeedback(null); showStep(step + 1); } };

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    const checkAccess = async () => {
      setAccess({ status: "checking" });
      try {
        const status = await getContributorStatus(controller.signal);
        if (!controller.signal.aborted) setAccess({ status });
      } catch (error) {
        if (!controller.signal.aborted) setAccess({ status: "error", message: contributionErrorMessage(error) });
      }
    };
    void checkAccess();
    return () => controller.abort();
  }, [user?.id, accessRevision]);
  useEffect(() => {
    if (section !== "route" || modes.length) return;
    const controller = new AbortController();
    const load = async () => {
      setModesLoading(true);
      setModesError("");
      try { const result = await listTransportModes(controller.signal); if (!controller.signal.aborted) setModes(result); }
      catch (error) { if (!controller.signal.aborted) setModesError(contributionErrorMessage(error)); }
      finally { if (!controller.signal.aborted) setModesLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [section, modes.length, modesRevision]);

  const requestAccess = async () => {
    if (busyRef.current || access.status !== "not-registered") return;
    const controller = new AbortController();
    requestRef.current = controller;
    busyRef.current = true;
    setPending("access");
    setFeedback(null);
    try {
      const profile = await requestContributorAccess(controller.signal);
      if (!controller.signal.aborted) {
        setAccess({ status: profile.is_enabled ? "active" : "pending" });
        setFeedback({ target: "access", kind: "success", message: profile.is_enabled ? "Your contributor profile is active. You can submit an update below." : "Request received. An administrator needs to activate your contributor profile before you can add or edit submissions. You can report an issue now." });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          try {
            const status = await getContributorStatus(controller.signal);
            if (!controller.signal.aborted) setAccess({ status });
          } catch (validationError) {
            if (!controller.signal.aborted) setAccess({ status: "error", message: contributionErrorMessage(validationError) });
          }
        } else setFeedback({ target: "access", kind: "error", message: contributionErrorMessage(error) });
      }
    } finally { busyRef.current = false; if (!controller.signal.aborted) setPending(null); }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busyRef.current || section !== "report" && access.status !== "active") return;
    if (step < lastStep) { nextStep(); return; }
    for (let index = 0; index <= lastStep; index += 1) if (!validateStep(index)) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const controller = new AbortController();
    requestRef.current = controller;
    busyRef.current = true;
    setPending("submission");
    setFeedback(null);
    try {
      const requireReference = (value: string) => {
        if (!new RegExp(`^${uuidPattern}$`).test(value)) throw new Error("Enter a valid submission reference ID.");
        return value;
      };
      const geography = (): StopProposal => {
        if (!city) throw new Error("Wait for the city catalogue to load, then try again.");
        const name = text("name");
        const latitude = Number(text("latitude"));
        const longitude = Number(text("longitude"));
        if (!name) throw new Error("Enter a name for this stop or place.");
        if (!text("latitude") || !text("longitude") || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new Error("Enter valid latitude and longitude coordinates.");
        return { name, latitude, longitude, city: city.id, country: city.country };
      };
      const placePayload = (): PlaceProposal => {
        const description = text("description");
        if (description.length < 50 || description.length > 256) throw new Error("Describe the place in 50 to 256 characters.");
        return { ...geography(), description, place_type: text("place_type") || null };
      };
      let receipt: SubmissionReceipt;
      let message = "Submitted for review. Your update will appear on the map after an administrator approves it.";
      if (section === "stop") receipt = await addStop(geography(), controller.signal);
      else if (section === "route") {
        const start = text("start");
        const end = text("end");
        const time = Number(text("time"));
        const price = Number(text("price"));
        const transport_mode = data.getAll("transport_mode").map(String);
        if (!start || !end || start === end) throw new Error("Choose two different stops for this route.");
        if (!transport_mode.length) throw new Error("Choose at least one travel mode.");
        if (!Number.isFinite(time) || time <= 0 || !Number.isFinite(price) || price < 0 || price >= 1e12) throw new Error("Enter a positive travel time and a valid fare.");
        receipt = await addRoute({ start, end, time, price, transport_mode }, controller.signal);
      } else if (section === "place") receipt = await addPlace(placePayload(), controller.signal);
      else if (section === "report" || manageAction === "archive") {
        const reason = text("reason");
        if (reason.length < 15) throw new Error("Describe the issue in at least 15 characters.");
        const id = requireReference(text("targetId"));
        receipt = section === "report" ? await reportCatalogueIssue(reportType, id, reason, controller.signal) : await requestArchival(manageType, id, reason, controller.signal);
        message = section === "report" ? "Report received. An administrator will review this issue before changing the map." : "Removal requested. An administrator will review your request; the published entry stays in place until then.";
      } else {
        receipt = await updatePlace(requireReference(text("targetId")), placePayload(), controller.signal);
        message = "Edit sent for review. The published place stays unchanged until an administrator approves your update.";
      }
      if (!controller.signal.aborted) {
        const reference = receipt.place_id ?? (section === "manage" ? text("targetId") : receipt.id);
        setFeedback({ target: "submission", kind: "success", message, reference, referenceLabel: section === "report" ? "Report reference" : section === "manage" ? "Original submission reference" : "Keep this submission reference" });
        setDrafts((current) => ({ ...current, [draftKey]: makeDraft(section === "manage" && manageAction === "edit" ? selectedPlace : undefined, defaultReference) }));
        showStep(0);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const status = contributorStatusFromError(error);
        if (section !== "report" && status) setAccess({ status });
        setFeedback({ target: "submission", kind: "error", message: contributionErrorMessage(error) });
      }
    }
    finally { busyRef.current = false; if (!controller.signal.aborted) setPending(null); }
  };


  return <section className="h-full overflow-y-auto overscroll-contain px-5 pt-7 pb-28 tablet:py-10 tablet:pr-9 tablet:pl-[136px]" aria-labelledby="contribute-title">
    <div className="mx-auto max-w-[920px]">
      <span className="eyebrow">Made better by you</span>
      <h1 id="contribute-title" className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Help your city move.</h1>
      <p className="mt-3 max-w-[570px] text-sm leading-relaxed text-secondary-text">Know a boarding point, a useful place, or a route that has changed? Share what you know with the next traveller.</p>

      <div className="mt-7 grid gap-4 desktop:grid-cols-[minmax(0,1fr)_280px] desktop:items-start">
        <div className="order-2 min-w-0 desktop:order-none desktop:col-start-2 desktop:row-start-1">
          <ContributorAccessPanel access={access} pending={pending} feedback={feedback?.target === "access" ? feedback : null} onRequest={() => void requestAccess()} onRetry={() => { setFeedback((current) => current?.target === "access" ? null : current); setAccessRevision((revision) => revision + 1); }} />
        </div>

        <div className="order-1 min-w-0 rounded-2xl border border-divider bg-surface desktop:order-none desktop:col-start-1 desktop:row-start-1">
          <nav className="flex flex-wrap gap-2 border-b border-divider p-4" aria-label="Contribution type">{sections.map(({ id, label, icon: Icon }) => <button type="button" key={id} disabled={Boolean(pending)} aria-pressed={section === id} onClick={() => { setSection(id); resetStep(); }} className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-[11px] font-medium disabled:opacity-50 ${section === id ? "bg-selected-item text-primary" : "text-secondary-text hover:bg-page"}`}><Icon size={15} aria-hidden="true" />{label}</button>)}</nav>
          <m.div key={section} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="p-5 tablet:p-6">
            <h2 className="text-xl font-semibold tracking-[-0.035em]">{section === "stop" ? "A stop worth knowing" : section === "route" ? "Connect two stops" : section === "place" ? "Put a place on the map" : section === "report" ? "Something changed?" : "Update your contribution"}</h2>
            <p className="mt-2 text-xs leading-relaxed text-secondary-text">{section === "stop" ? "Share the exact spot where people board." : section === "route" ? "Share a direct connection, its typical fare and travel time." : section === "place" ? "Help travellers find a destination around the city." : section === "report" ? "Tell us what is wrong so we can keep the map useful." : "Edit a place you created, or request removal of one of your submissions."}{needsLocation && city ? ` · ${city.name}` : ""}</p>
            {catalogueError && <p role="alert" className="mt-4 rounded-lg bg-error-bg p-3 text-xs text-error-text">{catalogueError} <button type="button" onClick={retry} className="min-h-8 font-semibold underline">Retry catalogue</button></p>}
            {needsAccess && <p className="mt-4 rounded-xl bg-page p-3 text-xs leading-relaxed text-secondary-text">{access.status === "checking" ? "Checking contributor access before you can send an update." : access.status === "pending" ? "You can send updates once your contributor profile has been activated." : access.status === "error" ? "Retry the access check before sending an update." : "Request contributor access to add or manage submissions."} <button type="button" disabled={Boolean(pending)} onClick={() => { setSection("report"); resetStep(); }} className="min-h-8 font-semibold text-primary underline underline-offset-3">Report an issue instead</button></p>}
            <form ref={formRef} noValidate onSubmit={submit} className="mt-5 scroll-mt-5 space-y-5">
              <SubmissionFeedback feedback={feedback?.target === "submission" ? feedback : null} />
              {stepLabels.length > 1 && <div>
                <p className="text-[11px] font-medium text-secondary-text">Step {step + 1} of {stepLabels.length}</p>
                <h3 ref={stepTitleRef} tabIndex={-1} className="mt-1 text-sm font-semibold outline-none">{stepLabels[step]}</h3>
                <div className="mt-3 flex gap-1.5" aria-hidden="true">{stepLabels.map((label, index) => <span key={label} className={`h-1 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-divider"}`} />)}</div>
              </div>}
              <fieldset disabled={Boolean(pending) || needsAccess} className="space-y-5 disabled:opacity-60">
                {section === "stop" && <fieldset data-step={0} className="space-y-5"><LocationFields field={field} /></fieldset>}
                {section === "route" && <>
                  <fieldset data-step={0} hidden={step !== 0} className="space-y-5">
                  <div className="grid gap-4 tablet:grid-cols-2">{([{ name: "start", label: "From" }, { name: "end", label: "To" }] as const).map(({ name, label }) => <Field key={name} label={label}><select {...field(name)} required className={fieldClass}><option value="" disabled>Choose a stop</option>{stops.map((stop) => <option key={stop.id} value={stop.id}>{stop.name} · {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}</option>)}</select></Field>)}</div>
                  {hasMoreStops && <button type="button" disabled={loadingMore} onClick={() => void loadMoreStops()} className="min-h-9 text-xs font-medium text-primary">{loadingMore ? "Loading…" : "Load more stops"}</button>}
                  </fieldset>
                  <fieldset data-step={1} hidden={step !== 1} className="space-y-5">
                  <div className="grid grid-cols-2 gap-3"><Field label="Travel time (minutes)"><input {...field("time")} type="number" required min="0.01" step="any" placeholder="25" className={fieldClass} /></Field><Field label="Typical fare (₦)"><input {...field("price")} type="number" required min="0" max="999999999999.99" step="0.01" placeholder="500" className={fieldClass} /></Field></div>
                  <fieldset><legend className="text-xs font-medium text-secondary-text">Travel modes</legend><div className="mt-2 flex flex-wrap gap-2">{modes.map((mode) => <label key={mode.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-divider px-3 text-xs"><input type="checkbox" name="transport_mode" value={mode.id} checked={draft.transport_mode.includes(mode.id)} onChange={(event) => { event.currentTarget.setCustomValidity(""); updateDraft({ transport_mode: event.currentTarget.checked ? [...draft.transport_mode, mode.id] : draft.transport_mode.filter((id) => id !== mode.id) }); }} className="size-4 accent-primary" />{mode.name}</label>)}</div>{modesLoading && <p role="status" className="mt-3 text-xs text-secondary-text">Loading travel modes…</p>}{modesError && <p role="alert" className="mt-2 text-xs text-error-text">{modesError} <button type="button" onClick={() => setModesRevision((value) => value + 1)} className="min-h-8 font-semibold underline">Retry</button></p>}{!modesLoading && !modesError && !modes.length && <p className="mt-2 text-xs text-secondary-text">No travel modes are available yet.</p>}</fieldset>
                  </fieldset>
                </>}
                {section === "place" && <><fieldset data-step={0} hidden={step !== 0} className="space-y-5"><LocationFields field={field} /></fieldset><fieldset data-step={1} hidden={step !== 1} className="space-y-5"><PlaceDetailsFields field={field} placeTypes={placeTypes} /></fieldset></>}
                {section === "report" && <fieldset data-step={0} className="space-y-5">
                  <Field label="What needs an update?"><select value={reportType} onChange={(event) => { setReportType(event.target.value as ContributionTarget); resetStep(); }} className={fieldClass}><option value="stop">A stop</option><option value="place">A place</option><option value="route">A route</option></select></Field>
                  {reportType === "route" ? <Field label="Route reference"><input {...field("targetId")} required pattern={uuidPattern} placeholder="Route reference from your journey" title="Enter the complete route reference ID" className={fieldClass} /><span className="mt-1.5 block text-[10px] font-normal">Open a journey and use “Report this route”, or paste its route reference.</span></Field> : <Field label={reportType === "stop" ? "Choose a stop" : "Choose a place"}><select {...field("targetId")} required className={fieldClass}><option value="" disabled>Select an entry</option>{initialId && initialTarget === reportType && !targets.some((target) => target.id === initialId) && <option value={initialId}>Selected {reportType}</option>}{targets.map((target) => <option key={target.id} value={target.id}>{target.name} · {target.latitude.toFixed(4)}, {target.longitude.toFixed(4)}</option>)}</select></Field>}
                  {(reportType === "stop" && hasMoreStops || reportType === "place" && hasMorePlaces) && <button type="button" disabled={loadingMore} onClick={() => void (reportType === "stop" ? loadMoreStops() : loadMorePlaces())} className="min-h-9 text-xs font-medium text-primary">{loadingMore ? "Loading…" : `Load more ${reportType === "stop" ? "stops" : "places"}`}</button>}
                  <Field label="What should we know?"><textarea {...field("reason")} required minLength={15} maxLength={128} rows={3} placeholder="For example, boarding has moved to the other side of the road." className={`${fieldClass} resize-y py-3`} /><span className="mt-1.5 block text-[10px] font-normal">15–128 characters. Describe the change clearly.</span></Field>
                </fieldset>}
                {section === "manage" && <>
                  <fieldset data-step={0} hidden={step !== 0} className="space-y-5">
                  <Field label="I want to"><select value={manageAction} onChange={(event) => { setManageAction(event.target.value as "edit" | "archive"); resetStep(); }} className={fieldClass}><option value="edit">Edit a place I created</option><option value="archive">Request removal of my submission</option></select></Field>
                  {manageAction === "edit" ? <>
                    {places.length > 0 && <Field label="Prefill from a published place"><select value={editPlaceId} onChange={(event) => { setEditPlaceId(event.target.value); resetStep(); }} className={fieldClass}><option value="">Use a submission reference</option>{places.map((place) => <option value={place.id} key={place.id}>{place.name}</option>)}</select></Field>}
                    <Field label="Place reference"><input {...field("targetId")} required pattern={uuidPattern} placeholder="Reference from your place submission" title="Enter the complete place reference ID" className={fieldClass} /></Field>
                  </> : <>
                    <Field label="Submission type"><select value={manageType} onChange={(event) => { setManageType(event.target.value as ContributionTarget); resetStep(); }} className={fieldClass}><option value="stop">Stop</option><option value="route">Route</option><option value="place">Place</option></select></Field>
                    <Field label="Submission reference"><input {...field("targetId")} required pattern={uuidPattern} placeholder="Reference from your original submission" title="Enter the complete submission reference ID" className={fieldClass} /></Field>
                  </>}
                  <p className="text-[11px] leading-relaxed text-secondary-text">Choose a place you created; ownership is checked when you send. Use its reference for an inactive entry. To suggest a change to someone else’s entry, report an issue instead.</p>
                  </fieldset>
                  {manageAction === "edit" ? <><fieldset data-step={1} hidden={step !== 1} className="space-y-5"><LocationFields field={field} /></fieldset><fieldset data-step={2} hidden={step !== 2} className="space-y-5"><PlaceDetailsFields field={field} placeTypes={placeTypes} /></fieldset></> : <fieldset data-step={1} hidden={step !== 1} className="space-y-5"><Field label="Why should it be removed?"><textarea {...field("reason")} required minLength={15} maxLength={256} rows={3} placeholder="Explain why this entry should be removed." className={`${fieldClass} resize-y py-3`} /><span className="mt-1.5 block text-[10px] font-normal">15–256 characters.</span></Field></fieldset>}
                </>}
              </fieldset>
              {needsLocation && !city && <p role="status" className="text-xs text-secondary-text">{loading ? "Loading your city…" : "The city catalogue is needed before submitting. Retry loading it above."}</p>}
              <div className="flex gap-3">
                {step > 0 && <button type="button" disabled={Boolean(pending)} onClick={() => { setFeedback(null); showStep(step - 1); }} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-divider px-4 text-sm font-medium hover:bg-page disabled:opacity-50"><ArrowLeft size={15} aria-hidden="true" />Back</button>}
                {step < lastStep ? <button type="button" disabled={Boolean(pending) || needsAccess} onClick={nextStep} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-white hover:bg-action-hover disabled:opacity-50">Next<ArrowRight size={16} aria-hidden="true" /></button> : <button type="submit" disabled={Boolean(pending) || needsAccess || needsLocation && !city || section === "route" && (modesLoading || !modes.length)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-white hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50">{pending === "submission" ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}{pending === "submission" ? "Sending…" : section === "report" ? "Send report" : section === "manage" && manageAction === "archive" ? "Request removal" : "Send for review"}</button>}
              </div>
              <p className="text-center text-[10px] leading-relaxed text-secondary-text">An administrator reviews updates before they change the map.</p>
            </form>
          </m.div>
        </div>
      </div>
    </div>
  </section>;
};

export default Contribute;
