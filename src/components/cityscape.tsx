import type { CSSProperties, ReactNode } from "react";

import skylineWhite from "../assets/images/landing/skyline-white.webp";
import trainWhite from "../assets/images/landing/train-white.webp";
import taxiWhite from "../assets/images/landing/taxi-white.webp";
import carWhite from "../assets/images/landing/car-left-white.webp";
import busWhite from "../assets/images/landing/bus-white.webp";
import minibusWhite from "../assets/images/landing/minibus-white.webp";
import stopBusWhite from "../assets/images/landing/stop-bus-white.webp";
import skylineLine from "../assets/images/landing/skyline-line.webp";
import trainLine from "../assets/images/landing/train-line.webp";
import taxiLine from "../assets/images/landing/taxi-line.webp";
import carLine from "../assets/images/landing/car-left-line.webp";
import busLine from "../assets/images/landing/bus-line.webp";
import minibusLine from "../assets/images/landing/minibus-line.webp";
import stopBusLine from "../assets/images/landing/stop-bus-line.webp";

const artwork = {
  white: { skyline: skylineWhite, train: trainWhite, taxi: taxiWhite, car: carWhite, bus: busWhite, minibus: minibusWhite, stopBus: stopBusWhite },
  line: { skyline: skylineLine, train: trainLine, taxi: taxiLine, car: carLine, bus: busLine, minibus: minibusLine, stopBus: stopBusLine },
} as const;

// Seconds to cross, and how much further along the "line" skyline starts, so
// the two skylines on the page never look in step.
const lanes = {
  rail: { duration: 38, shift: 9, leftbound: false },
  farRoad: { duration: 22, shift: 5, leftbound: true },
  nearRoad: { duration: 26, shift: 6, leftbound: false },
} as const;

// Positions and sizes are percentages of the skyline. `rest` is where a
// vehicle stands when motion is reduced.
const traffic = [
  { vehicle: "train", lane: "rail", rest: 5.25, top: 43.73, width: 19.25, start: 7.84 },
  { vehicle: "train", lane: "rail", rest: 69, top: 43.73, width: 19.25, start: 26.2 },
  { vehicle: "taxi", lane: "farRoad", rest: 8.83, top: 67.47, width: 7.25, start: 16.86 },
  { vehicle: "car", lane: "farRoad", rest: 82.62, top: 67.73, width: 7.46, start: 4.56 },
  { vehicle: "bus", lane: "nearRoad", rest: 33.33, top: 81.73, width: 12.33, start: 10.9 },
  { vehicle: "minibus", lane: "nearRoad", rest: 9, top: 83.73, width: 8.21, start: 6.11 },
  { vehicle: "taxi", lane: "nearRoad", rest: 78.92, top: 85.87, width: 7.25, start: 19.88 },
] as const;

type CityscapeProps = {
  variant: keyof typeof artwork;
  alt: string;
  className?: string;
  /** People standing at the roadside, in front of the traffic. */
  children?: ReactNode;
};

/*
 * Abuja's skyline with traffic moving through it, bled to the edges of a
 * section that has 32px of side padding.
 */
const Cityscape = ({ variant, alt, className = "", children }: CityscapeProps) => {
  const art = artwork[variant];
  const isLine = variant === "line";

  return (
    <div className={`cityscape relative left-1/2 w-[calc(100%+64px)] -translate-x-1/2 ${className}`}>
      <img src={art.skyline} alt={alt} width="2400" height="750" className="block h-auto w-full max-w-none" />

      {traffic.map(({ vehicle, lane, rest, top, width, start }) => {
        const { duration, shift, leftbound } = lanes[lane];
        return (
          <img
            key={`${vehicle}-${rest}`}
            src={art[vehicle]}
            alt=""
            className={`cityscape-vehicle absolute z-1 h-auto max-w-none ${leftbound ? "is-leftbound" : ""}`}
            style={{
              "--rest": `${rest}cqw`,
              top: `${top}%`,
              width: `${width}%`,
              animationDuration: `${duration}s`,
              animationDelay: `-${start + (isLine ? shift : 0)}s`,
            } as CSSProperties}
          />
        );
      })}

      {/* Pulls in at the stop, waits, then leaves */}
      <img
        src={art.stopBus}
        alt=""
        className="cityscape-vehicle is-stopping absolute top-[63.733%] z-2 h-auto w-[12.083%] max-w-none"
        style={{ "--rest": "43.333cqw", animationDelay: isLine ? "-12s" : "0s" } as CSSProperties}
      />

      {children}
    </div>
  );
};

export default Cityscape;
