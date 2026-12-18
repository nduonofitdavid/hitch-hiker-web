import { useId } from "react";
import { BusFront, CarTaxiFront, SignpostBig, TrainFront } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type TransitStopProps = {
  x: number;
  y: number;
  icon: LucideIcon;
  tone?: "blue" | "teal" | "warm";
};

const stopTones = {
  blue: { background: "var(--color-selected-item)", foreground: "var(--color-primary)" },
  teal: { background: "var(--color-accent-teal-soft)", foreground: "var(--color-accent-teal)" },
  warm: { background: "var(--color-artwork-warm)", foreground: "var(--color-accent-warm)" },
};

const TransitStop = ({ x, y, icon: Icon, tone = "blue" }: TransitStopProps) => {
  const { background, foreground } = stopTones[tone];
  return <g transform={`translate(${x} ${y})`} aria-hidden="true">
    <rect x="-19" y="-19" width="38" height="38" rx="12" fill={background} stroke={foreground} strokeWidth="1.5" />
    <Icon x={-11} y={-11} width={22} height={22} stroke={foreground} strokeWidth={1.6} />
  </g>;
};

const TransitArtwork = () => {
  const id = useId();
  const clipId = `${id}-city-clip`;
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const footprint = "M136 76L191 64Q207 61 216 78L233 107L281 94Q293 91 303 101L333 116L382 101Q398 98 410 112L444 148L453 190L487 214Q499 225 493 241L480 278L498 312Q503 325 491 337L463 365L455 408Q454 424 438 431L395 451L350 443L318 474Q307 483 295 474L264 453L226 464Q213 468 202 456L177 429L136 424Q120 423 116 406L104 367L76 348Q63 340 69 324L84 288L70 254Q62 237 74 222L95 201L91 165Q88 149 101 138L117 123L120 94Q122 81 136 76Z";
  const primaryRoute = "M145 135C168 142 188 155 201 178L226 207Q240 225 263 233Q284 242 298 269L323 305Q334 318 337 339";
  const secondaryRoute = "M389 162Q352 168 333 195L304 221Q285 238 263 233L235 255Q219 270 219 294V369Q219 388 235 401";

  return (
    <svg className="block h-auto w-full" viewBox="0 0 560 540" fill="none" role="img" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <title id={titleId}>Everyday connections around Abuja</title>
      <desc id={descriptionId}>A stylized city map with neighborhood roads, green spaces, and a transit line from Kubwa in the northwest toward Berger. Bus, train, taxi, and terminal icons mark connections. This is an illustration, not a navigational map.</desc>
      <defs>
        <clipPath id={clipId}><path d={footprint} /></clipPath>
      </defs>

      <path d={footprint} fill="var(--color-artwork-surface)" stroke="var(--color-primary)" strokeOpacity=".08" />
      <g clipPath={`url(#${clipId})`}>
        <g fill="var(--color-artwork-blocks)" fillOpacity=".8">
          <path d="M140 89L184 80L205 115L170 132L137 116Z" />
          <path d="M243 126L280 113L307 133L291 164L255 159Z" />
          <path d="M185 197L211 221L196 249L160 237L163 208Z" />
          <path d="M106 256L140 248L158 280L141 312L106 303Z" />
          <path d="M279 276L305 294L297 326L263 330L249 302Z" />
          <path d="M351 238L388 218L415 246L402 280L364 278Z" />
          <path d="M411 313L451 299L472 323L447 349L417 345Z" />
          <path d="M150 369L181 349L197 374L190 408L158 404Z" />
          <path d="M263 373L294 362L315 389L294 414L262 403Z" />
          <path d="M323 425L350 410L375 430L350 450Z" />
        </g>
        <g fill="var(--color-artwork-parks)" fillOpacity=".5">
          <path d="M339 132L378 120L403 145L395 175L361 184L339 162Z" />
          <path d="M119 322L146 309L176 329L173 351L146 366L126 349Z" />
          <path d="M365 355L394 345L425 365L422 398L390 413L363 391Z" />
          <path d="M224 420L244 409L262 430L249 449L229 444Z" />
        </g>
        <g stroke="var(--color-artwork-roads)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M111 125L156 158L197 197L240 227L289 245L339 282L380 332L437 365" />
          <path d="M151 66L168 114L195 149L233 167L284 172L333 195L379 206L463 193" />
          <path d="M92 215L140 214L184 232L219 264L256 295L302 312L346 339L385 386L403 457" />
          <path d="M321 105L310 151L304 194L278 234L257 277L237 322L235 372L248 463" />
          <path d="M407 125L386 165L378 211L387 256L415 292L466 320" />
          <path d="M78 314L125 333L171 340L219 330L265 349L309 378L348 426" />
        </g>
        <g stroke="var(--color-artwork-roads)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".85">
          <path d="M126 174L158 180L179 160L196 127M210 104L220 137L244 147L259 121M231 167L215 192L220 219" />
          <path d="M260 174L254 201L280 215M333 137L356 151L365 184M333 195L345 228L330 251" />
          <path d="M440 225L415 235L427 270L457 279M112 239L139 263L132 287M162 244L174 278L207 288" />
          <path d="M278 274L310 265L339 282M183 295L172 319L181 347M302 312L301 342L322 356" />
          <path d="M352 308L374 296L391 312M414 329L402 352L414 376M127 374L155 380L165 413" />
          <path d="M190 408L216 394L235 406M273 379L283 409L308 426" />
        </g>
      </g>

      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={secondaryRoute} stroke="var(--color-page)" strokeWidth="8" strokeOpacity=".9" />
        <path d={secondaryRoute} stroke="var(--color-artwork-route)" strokeWidth="3.5" />
        <path d={primaryRoute} stroke="var(--color-page)" strokeWidth="9" strokeOpacity=".9" />
        <path d={primaryRoute} stroke="var(--color-bus-route)" strokeWidth="4.5" />
      </g>
      <g fill="var(--color-page)" stroke="var(--color-primary)" strokeWidth="1.8">
        <circle cx="201" cy="178" r="4.5" />
        <circle cx="263" cy="233" r="7" />
        <circle cx="298" cy="269" r="4.5" />
      </g>
      <TransitStop x={145} y={135} icon={BusFront} />
      <TransitStop x={389} y={162} icon={TrainFront} tone="teal" />
      <TransitStop x={337} y={339} icon={SignpostBig} />
      <TransitStop x={235} y={401} icon={CarTaxiFront} tone="warm" />
      <g fill="var(--color-main-text)" stroke="var(--color-page)" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontSize="14" fontWeight="600">
        <text x="176" y="139">Kubwa</text>
        <text x="369" y="344">Berger</text>
      </g>
      <text x="366" y="406" fill="var(--color-secondary-text)" fontSize="12" fontWeight="500" letterSpacing="1">Abuja</text>
      <g stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".45" aria-hidden="true"><path d="M478 106V87M473 93L478 87L483 93" /></g>
      <text x="475" y="78" fill="var(--color-secondary-text)" fontSize="9" fontWeight="500">N</text>
    </svg>
  );
};

export default TransitArtwork;
