import { createRoot } from "react-dom/client";
import { createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { locationSchema } from "../app/navigation";
import type { Session } from "../features/patches/session";
import { Viewer } from "./Viewer";
import "@fontsource-variable/dm-sans";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/archivo-black/latin.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../styles.css";

declare const __PUBLIC_LIBRARY__: Session[];
const root = createRootRoute({
  validateSearch: (raw) => locationSchema.parse(raw),
  component: () => <Viewer library={__PUBLIC_LIBRARY__} />,
});
const router = createRouter({ routeTree: root, basepath: import.meta.env.BASE_URL });
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </MotionConfig>,
);
