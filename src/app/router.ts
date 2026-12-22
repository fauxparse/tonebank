import { AlbumPage } from "../features/album/AlbumPage";
import { redirect, createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { Layout } from "./Layout";
import { Library } from "../features/library/Library";
import { Workspace } from "../features/patches/Workspace";
import { albumId, locationSchema } from "./navigation";
const root = createRootRoute({
  component: Layout,
  validateSearch: (raw) => locationSchema.parse(raw),
});
export const router = createRouter({
  routeTree: root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/", component: Workspace }),
    createRoute({
      getParentRoute: () => root,
      path: "/album",
      component: AlbumPage,
      beforeLoad: ({ search }) => {
        if (search.album) return;
        const album = JSON.parse(localStorage.getItem("album") ?? "null");
        if (album)
          throw redirect({
            to: "/album",
            search: { ...search, album: albumId(album.record) },
            replace: true,
          });
      },
    }),
    createRoute({ getParentRoute: () => root, path: "/saved", component: Library }),
  ]),
});
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
