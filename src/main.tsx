import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./app/router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/dm-sans";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/archivo-black/latin.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles.css";
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </MotionConfig>,
);
