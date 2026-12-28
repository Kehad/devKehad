import { lazy } from "react";

export const Car = lazy(() => import("./components/ExperienceJourney/Car").then(m => ({ default: m.Car })));
export const Bicycle = lazy(() => import("./components/Characters/Bicycle").then(m => ({ default: m.Bicycle })));
