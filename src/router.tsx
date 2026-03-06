import { createHashRouter } from "react-router-dom";
import FilterPage, { loader } from "./FilterPage";

export const router = createHashRouter([
  {
    path: "/",
    element: <FilterPage />,
    loader,
  },
]);