import { AlbumPage } from "./features/album/AlbumPage";
import { createRoot } from "react-dom/client";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Layout } from "./app/Layout";
import { Library } from "./features/library/Library";
import { Workspace } from "./features/patches/Workspace";
import "@fontsource-variable/dm-sans";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/archivo-black/latin.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles.css";
const root = createRootRoute({ component: Layout });
const router = createRouter({
  routeTree: root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/", component: Workspace }),
    createRoute({ getParentRoute: () => root, path: "/album", component: AlbumPage }),
    createRoute({ getParentRoute: () => root, path: "/saved", component: Library }),
  ]),
});
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </MotionConfig>,
);
