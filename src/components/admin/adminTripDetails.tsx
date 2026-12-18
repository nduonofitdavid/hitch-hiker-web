import type { AdminTripDetail } from "../../interfaces/adminActivity";
import { formatDateTime as displayDate, formatDistance, formatDuration, formatFare } from "../../common/format";
import Reference from "./recordReference";
import JourneyLeg from "../journeyLeg";

const AdminTripDetails = ({ trip }: { trip: AdminTripDetail }) => (
  <section className="rounded-xl border border-divider bg-page p-4 tablet:p-5" aria-label="Read-only trip details">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Journey details</h3><span className="text-[11px] text-secondary-text">Read only</span></div>
    <Reference label="Trip" value={trip.id} />
    <Reference label="User" value={trip.user_id} />
    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-xs min-[1100px]:grid-cols-4">
      <div><dt className="text-secondary-text">Fare</dt><dd className="mt-1.5 font-semibold">{formatFare(trip.price)}</dd></div>
      <div><dt className="text-secondary-text">Duration</dt><dd className="mt-1.5 font-semibold">{formatDuration(trip.time)}</dd></div>
      <div><dt className="text-secondary-text">Distance{trip.distance_estimated ? " (estimated)" : ""}</dt><dd className="mt-1.5 font-semibold">{formatDistance(trip.distance)}</dd></div>
      <div><dt className="text-secondary-text">Completed</dt><dd className="mt-1.5 font-medium">{trip.completed_at ? displayDate(trip.completed_at) : "Not completed"}</dd></div>
    </dl>
    {trip.itinerary.length ? <ol className="mt-5 space-y-6 border-t border-divider pt-5">{[...trip.itinerary].sort((a, b) => a.route_position - b.route_position).map((block, index) => <JourneyLeg key={`${block.route_position}-${index}`} block={block} index={index} last={index === trip.itinerary.length - 1} showReferences />)}</ol> : <p className="mt-5 border-t border-divider pt-4 text-xs leading-6 text-secondary-text">No saved itinerary is available for this trip.</p>}
  </section>
);

export default AdminTripDetails;
