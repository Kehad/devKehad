import { lazy } from "react";

export const Car = lazy(() => import("./Car").then(m => ({ default: m.Car })));
export const Bicycle = lazy(() => import("./Bicycle").then(m => ({ default: m.Bicycle })));
