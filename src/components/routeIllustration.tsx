import { useId } from "react";

const RouteIllustration = ({ blocked = false }: { blocked?: boolean }) => {
  const illustrationId = useId();

  return (
    <svg viewBox="0 0 560 360" className="mx-auto h-auto w-full max-w-[560px]" role="img" aria-labelledby={`${illustrationId}-title ${illustrationId}-description`}>
      <title id={`${illustrationId}-title`}>{blocked ? "An attendant beside a closed transit route" : "A transit route with a missing connection"}</title>
      <desc id={`${illustrationId}-description`}>{blocked ? "A map route leads to a barrier, where a transit attendant holds up a hand to mark a restricted area." : "A blue route crosses a city map, with a short gap before the final stop."}</desc>
      <defs>
        <clipPath id={`${illustrationId}-map`}><rect x="24" y="35" width="512" height="278" rx="32" /></clipPath>
        <pattern id={`${illustrationId}-blocks`} x="0" y="0" width="92" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)">
          <rect x="7" y="7" width="76" height="64" rx="9" fill="var(--color-artwork-blocks)" />
        </pattern>
      </defs>
      <rect x="24" y="43" width="512" height="278" rx="32" fill="var(--color-main-text)" opacity=".04" />
      <g clipPath={`url(#${illustrationId}-map)`}>
        <rect x="24" y="35" width="512" height="278" fill="var(--color-artwork-surface)" />
        <rect x="24" y="35" width="512" height="278" fill={`url(#${illustrationId}-blocks)`} />
        <path d="M5 154 118 115 183 135 219 109 307 115 376 86 564 104M64 12 116 104 134 190 185 252 192 342M340 18 309 122 345 222 316 339M8 260 136 222 228 231 355 188 565 235" fill="none" stroke="var(--color-artwork-roads)" strokeWidth="12" strokeLinejoin="round" />
        <path d="m437 39-39 69 31 38 84-11 33-66Zm-221 190-45 33 24 54 75-10 8-57Z" fill="var(--color-artwork-parks)" opacity=".45" />
        <path d="M3 152 118 113 183 133 219 107 307 113 376 84 564 102" fill="none" stroke="var(--color-artwork-warm)" strokeWidth="3" />
        <path d={blocked ? "M91 241C134 241 139 181 188 181H286" : "M91 241C134 241 139 181 188 181H255"} fill="none" stroke="var(--color-artwork-roads)" strokeWidth="14" strokeLinecap="round" />
        <path d={blocked ? "M91 241C134 241 139 181 188 181H286" : "M91 241C134 241 139 181 188 181H255"} fill="none" stroke="var(--color-bus-route)" strokeWidth="6" strokeLinecap="round" />
        <path d={blocked ? "M352 181H391C433 181 442 150 471 150" : "M325 181H391C433 181 442 150 471 150"} fill="none" stroke="var(--color-secondary-text)" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 11" opacity=".45" />
        <circle cx="91" cy="241" r="9" fill="var(--color-surface)" stroke="var(--color-bus-route)" strokeWidth="4" />
        <circle cx="188" cy="181" r="6" fill="var(--color-surface)" stroke="var(--color-bus-route)" strokeWidth="3" />
        <circle cx="471" cy="150" r="9" fill="var(--color-surface)" stroke="var(--color-secondary-text)" strokeWidth="3" />
      </g>
      <rect x="24.5" y="35.5" width="511" height="277" rx="31.5" fill="none" stroke="var(--color-divider)" />
      {blocked ? <g>
        <ellipse cx="336" cy="310" rx="77" ry="10" fill="var(--color-main-text)" opacity=".06" />
        <path d="M284 180v112m64-112v112" stroke="var(--color-secondary-text)" strokeWidth="6" strokeLinecap="round" />
        <rect x="265" y="172" width="103" height="29" rx="7" fill="var(--color-surface)" stroke="var(--color-divider)" strokeWidth="2" />
        <path d="m277 193 11-13m13 13 11-13m13 13 11-13m13 13 8-10" stroke="var(--color-transit-accent)" strokeWidth="5" strokeLinecap="round" />
        <path d="m412 238-11 60m27-60 13 60" stroke="var(--color-main-text)" strokeWidth="10" strokeLinecap="round" />
        <path d="M397 301h10m29 0h12" stroke="var(--color-main-text)" strokeWidth="7" strokeLinecap="round" />
        <path d="M400 166q17-10 34 0l6 75h-47Z" fill="var(--color-action)" />
        <path d="m404 174 13 18 13-18m-14 18v39" fill="none" stroke="var(--color-artwork-roads)" strokeWidth="3" opacity=".9" />
        <path d="m399 177-28 12-20-23m82 13 17 28" fill="none" stroke="var(--color-main-text)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m352 167-5-13m5 13v-18m0 18 6-13" fill="none" stroke="var(--color-main-text)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="417" cy="143" r="15" fill="var(--color-transit-accent)" />
        <path d="M400 135q17-17 34 0v5h-34Z" fill="var(--color-main-text)" />
        <path d="M398 141h28" stroke="var(--color-main-text)" strokeWidth="4" strokeLinecap="round" />
        <rect x="425" y="193" width="7" height="10" rx="2" fill="var(--color-artwork-roads)" opacity=".9" />
      </g> : <g>
        <circle cx="290" cy="181" r="27" fill="var(--color-surface)" stroke="var(--color-divider)" strokeWidth="2" />
        <path d="m281 172 18 18m0-18-18 18" stroke="var(--color-transit-accent)" strokeWidth="4" strokeLinecap="round" />
        <path d="M265 181h-10m80 0h-10" stroke="var(--color-bus-route)" strokeWidth="5" strokeLinecap="round" />
      </g>}
      <g transform="translate(46 53)">
        <rect width="50" height="45" rx="13" fill="var(--color-surface)" stroke="var(--color-divider)" />
        <path d="M17 27V15q0-3 3-3h10q3 0 3 3v12Zm0-6h16m-14-9h12m-12 17v4m12-4v4" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="21" cy="25" r="1" fill="var(--color-primary)" /><circle cx="29" cy="25" r="1" fill="var(--color-primary)" />
      </g>
    </svg>
  );
};

export default RouteIllustration;
