import { House, MapPin, Route } from "lucide-react";

export const appNavigation = [
  { label: "Home", path: "/dashboard", icon: House, end: true },
  { label: "Trips", path: "/dashboard/trips", icon: Route, end: false },
  { label: "Places", path: "/dashboard/places", icon: MapPin, end: false },
];
