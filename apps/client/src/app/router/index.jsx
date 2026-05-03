import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { routeConfig } from "./route-config.jsx";

const router = createBrowserRouter(routeConfig);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
