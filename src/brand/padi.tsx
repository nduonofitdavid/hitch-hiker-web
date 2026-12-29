// Reserved branding, not under the Apache License: see BRANDING.md.
import { useState, type ReactNode } from "react";

type PadiTone = "blue" | "sky" | "midnight" | "white" | "cream" | "red" | "green" | "yellow" | "orange" | "purple";
type PadiPose = "stand" | "back" | "phone" | "map" | "think" | "wave" | "point" | "guide";
type PadiEyes = "default" | "ahead" | "look" | "lookLeft" | "down" | "happy" | "confused" | "found" | "arrived";
type PadiGear = "none" | "backpack" | "suitcase" | "hausa" | "fila";
type PadiMotion = "blink" | "read" | "scan" | "nod" | "none";

export type PadiProps = {
  /** Width in pixels. The height follows from the drawing. */
  width: number;
  tone?: PadiTone;
  pose?: PadiPose;
  /** Ignored from the back, and in the guide pose, which moves its own eyes. */
  eyes?: PadiEyes;
  /** The backpack only shows from the back. */
  gear?: PadiGear;
  motion?: PadiMotion;
  /** Hops every few seconds. A waving Padi then only waves mid-hop. */
  jump?: boolean;
};

const BLUE = "#1A56E8";
const MIDNIGHT = "#0A1230";

const tones: Record<PadiTone, { body: string; eye: string; gear: string }> = {
  blue: { body: BLUE, eye: "#FFFFFF", gear: MIDNIGHT },
  sky: { body: "#7EA5F4", eye: MIDNIGHT, gear: BLUE },
  midnight: { body: MIDNIGHT, eye: "#FFFFFF", gear: BLUE },
  white: { body: "#FFFFFF", eye: BLUE, gear: MIDNIGHT },
  cream: { body: "#F5E2BC", eye: MIDNIGHT, gear: MIDNIGHT },
  red: { body: "#E5484D", eye: "#FFFFFF", gear: MIDNIGHT },
  green: { body: "#1B9356", eye: "#FFFFFF", gear: MIDNIGHT },
  yellow: { body: "#F7BE1B", eye: MIDNIGHT, gear: "#E5484D" },
  orange: { body: "#F2762E", eye: "#FFFFFF", gear: "#F7BE1B" },
  purple: { body: "#7C5CFC", eye: "#FFFFFF", gear: "#F7BE1B" },
};

const motionClass: Record<PadiMotion, string> = {
  blink: "",
  read: "padi-read",
  scan: "padi-scan",
  nod: "padi-nod-eyes",
  none: "",
};

const strokeEye = { fill: "none", stroke: "currentColor", strokeWidth: 10, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// Drawn in `currentColor`, which the wrapping group sets to the tone's eye colour.
const eyeShapes: Record<PadiEyes, ReactNode> = {
  default: <><rect x="76" y="104" width="17" height="40" rx="8.5" /><rect x="107" y="104" width="17" height="40" rx="8.5" /></>,
  ahead: <><rect x="76" y="110" width="17" height="36" rx="8.5" /><rect x="107" y="110" width="17" height="36" rx="8.5" /></>,
  look: <><rect x="86" y="110" width="17" height="36" rx="8.5" /><rect x="117" y="110" width="17" height="36" rx="8.5" /></>,
  lookLeft: <><rect x="66" y="110" width="17" height="36" rx="8.5" /><rect x="97" y="110" width="17" height="36" rx="8.5" /></>,
  down: <><rect x="78" y="98" width="16" height="26" rx="8" /><rect x="106" y="98" width="16" height="26" rx="8" /></>,
  happy: <><path d="M71 133 Q83 112 95 133" {...strokeEye} /><path d="M105 133 Q117 112 129 133" {...strokeEye} /></>,
  confused: <><rect x="74" y="116" width="16" height="26" rx="8" transform="rotate(-24 82 129)" /><rect x="108" y="100" width="17" height="44" rx="8.5" /></>,
  found: <><rect x="70" y="112" width="24" height="12" rx="6" /><rect x="107" y="100" width="17" height="40" rx="8.5" /></>,
  arrived: <><path d="M68 124 L80 136 L96 112" {...strokeEye} /><path d="M104 124 L116 136 L132 112" {...strokeEye} /></>,
};

const HausaCap = () => (
  <>
    <path d="M50 78 L55 30 Q100 22 145 30 L150 78 Z" fill="#FFFFFF" stroke={MIDNIGHT} strokeWidth="4" strokeLinejoin="round" />
    <path d="M60 66 L70 52 L80 66 L90 52 L100 66 L110 52 L120 66 L130 52 L140 66" fill="none" stroke={BLUE} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M58 38 Q100 31 142 38" fill="none" stroke={MIDNIGHT} strokeWidth="3" strokeDasharray="2 5" strokeLinecap="round" />
  </>
);

const FilaCap = () => (
  <>
    <path d="M42 82 C38 42 70 26 106 28 C142 30 162 50 158 82 Z" fill={MIDNIGHT} />
    <path d="M62 42 C32 30 10 52 16 78 C30 80 46 70 56 58 Z" fill={MIDNIGHT} />
    <path d="M56 46V78M68 38V78M80 34V78M92 32V78M104 32V78M116 32V78M128 35V78M140 41V78M150 52V78" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
  </>
);

const Backpack = ({ color }: { color: string }) => (
  <>
    <g fill="none" stroke={color} strokeLinecap="round">
      <path d="M80 110 C76 94 71 80 60 68" strokeWidth="9" />
      <path d="M120 110 C124 94 129 80 140 68" strokeWidth="9" />
      <path d="M72 164 C60 162 50 156 42 146" strokeWidth="8" />
      <path d="M128 164 C140 162 150 156 158 146" strokeWidth="8" />
      <path d="M90 104 Q100 92 110 104" strokeWidth="4.5" />
    </g>
    <rect x="66" y="102" width="68" height="72" rx="17" fill={color} />
    <rect x="76" y="138" width="48" height="27" rx="9" fill="#FFFFFF" opacity="0.16" />
    <rect x="91" y="114" width="18" height="5" rx="2.5" fill="#FFFFFF" opacity="0.4" />
  </>
);

const Suitcase = ({ color, body }: { color: string; body: string }) => (
  <>
    <path d="M172 162V138M184 162V138" stroke={color} strokeWidth="4" strokeLinecap="round" />
    <rect x="166" y="134" width="24" height="8" rx="4" fill={color} />
    <rect x="164" y="160" width="30" height="44" rx="7" fill={color} />
    <path d="M174 168V196M184 168V196" stroke="#FFFFFF" strokeWidth="3" opacity="0.3" strokeLinecap="round" />
    <circle cx="170" cy="207" r="3.5" fill={MIDNIGHT} />
    <circle cx="188" cy="207" r="3.5" fill={MIDNIGHT} />
    <circle cx="166" cy="140" r="9" fill={body} />
  </>
);

const Phone = ({ body }: { body: string }) => (
  <>
    <rect x="156" y="100" width="17" height="40" rx="8.5" fill={body} transform="rotate(-28 164 136)" />
    <g transform="rotate(10 176 105)">
      <rect x="160" y="78" width="32" height="54" rx="7" fill={MIDNIGHT} />
      <rect x="164" y="84" width="24" height="42" rx="3.5" fill="#FFFFFF" />
      <path d="M170 120 L171 108 L183 103 L184 94" fill="none" stroke={BLUE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <circle cx="171" cy="128" r="9" fill={body} />
  </>
);

const PaperMap = ({ body }: { body: string }) => (
  <>
    <polygon points="32,132 76,124 124,132 168,124 168,182 124,190 76,182 32,190" fill="#FFFFFF" stroke={MIDNIGHT} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M76 124V182M124 132V190" stroke={MIDNIGHT} strokeWidth="2" opacity="0.35" />
    <path d="M46 172 C62 150 84 168 100 152 S136 138 154 144" fill="none" stroke={BLUE} strokeWidth="4" strokeDasharray="1 7" strokeLinecap="round" />
    <circle cx="46" cy="172" r="5" fill={MIDNIGHT} />
    <path d="M154 150 C154 150 146 141 146 136 A8 8 0 0 1 162 136 C162 141 154 150 154 150 Z" fill={BLUE} />
    <path d="M60 140 L66 150 M84 140 L92 146 M110 170 L116 162" stroke={MIDNIGHT} strokeWidth="2" opacity="0.25" strokeLinecap="round" />
    <circle cx="34" cy="158" r="10" fill={body} />
    <circle cx="166" cy="158" r="10" fill={body} />
  </>
);

const questions = [
  { transform: "translate(176 34)", delay: "0s" },
  { transform: "translate(40 40) scale(.72)", delay: "1.1s" },
  { transform: "translate(192 70) scale(.55)", delay: "2.2s" },
];

const Thinking = ({ body }: { body: string }) => (
  <>
    <g className="padi-scratch">
      <rect x="158" y="56" width="17" height="52" rx="8.5" fill={body} transform="rotate(-18 166 104)" />
      <circle cx="156" cy="62" r="10" fill={body} />
    </g>
    {questions.map(({ transform, delay }) => (
      <g key={transform} transform={transform}>
        <g className="padi-question" style={{ animationDelay: delay }}>
          <path d="M-9 -8 Q-9 -20 0 -20 Q9 -20 9 -10 Q9 -3 1 0 L1 6" fill="none" stroke={MIDNIGHT} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="1" cy="15" r="3.4" fill={MIDNIGHT} />
        </g>
      </g>
    ))}
  </>
);

const RightArm = () => <rect x="157" y="110" width="17" height="42" rx="8.5" />;

const PointingArm = () => (
  <>
    <rect x="160" y="112" width="46" height="16" rx="8" />
    <circle cx="206" cy="120" r="10" />
  </>
);

const WavingArm = ({ jump }: { jump: boolean }) => (
  <>
    <g className={jump ? "padi-wave is-jumping" : "padi-wave"}>
      <g transform="rotate(32 165 126)">
        <rect x="155" y="64" width="20" height="64" rx="10" />
        <circle cx="165" cy="64" r="12.5" />
      </g>
    </g>
    {jump && <g className="padi-wave-rest"><RightArm /></g>}
  </>
);

/*
 * Padi, the Hitch Hiker mascot. Decorative, so it is hidden from assistive
 * technology. Still copies of the poses live in src/brand/mascots.
 */
const Padi = ({ width, tone = "blue", pose = "stand", eyes = "default", gear = "none", motion = "blink", jump = false }: PadiProps) => {
  // Each Padi blinks at its own moment.
  const [blinkDelay] = useState(() => `${(Math.random() * 4).toFixed(2)}s`);
  const { body, eye, gear: gearColor } = tones[tone];
  const isBack = pose === "back";
  const hasLeftArm = pose !== "map";
  const hasRightArm = pose === "stand" || pose === "back";

  const headClass = motion === "nod" ? "padi-nod" : undefined;

  const renderEyes = (name: PadiEyes) => (
    <g className={motion === "none" ? undefined : "padi-blink"} style={{ animationDelay: blinkDelay }}>
      {eyeShapes[name]}
    </g>
  );

  return (
    <svg viewBox="0 0 200 216" width={width} height={width * 1.08} className="block shrink-0 overflow-visible" aria-hidden="true">
      <ellipse className={jump ? "padi-ground padi-jump-shadow" : "padi-ground"} cx="100" cy="209" rx="54" ry="5" fill={MIDNIGHT} opacity="0.15" />
      <g className={jump ? "padi-jump" : undefined}>
        <g fill={body}>
          <rect x="66" y="168" width="26" height="40" rx="11" />
          <rect x="108" y="168" width="26" height="40" rx="11" />
          {hasLeftArm && <rect x="26" y="110" width="17" height="42" rx="8.5" />}
          {hasRightArm && <RightArm />}
          <rect className={headClass} x="40" y="70" width="120" height="110" rx="34" />
        </g>

        {isBack && <rect className={headClass} x="40" y="70" width="120" height="110" rx="34" opacity="0.06" />}

        {!isBack && pose !== "guide" && (
          <g className={motionClass[motion]} color={eye} fill="currentColor">
            {renderEyes(eyes)}
          </g>
        )}

        {/* Alternates between pointing the way and looking back at whoever asked */}
        {pose === "guide" && (
          <>
            <g fill={body}>
              <g className="padi-guide-point"><PointingArm /></g>
              <g className="padi-guide-rest"><RightArm /></g>
            </g>
            <g color={eye} fill="currentColor">
              <g className="padi-guide-eyes">{renderEyes("ahead")}</g>
            </g>
          </>
        )}

        {gear === "hausa" && <g className={headClass}><HausaCap /></g>}
        {gear === "fila" && <g className={headClass}><FilaCap /></g>}
        {gear === "backpack" && isBack && <Backpack color={gearColor} />}
        {gear === "suitcase" && <Suitcase color={gearColor} body={body} />}

        {pose === "phone" && <Phone body={body} />}
        {pose === "think" && <Thinking body={body} />}
        {pose === "wave" && <g fill={body}><WavingArm jump={jump} /></g>}
        {pose === "point" && <g className="padi-point" fill={body}><PointingArm /></g>}
        {pose === "map" && <PaperMap body={body} />}
      </g>
    </svg>
  );
};

export default Padi;
