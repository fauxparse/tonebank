import type { Connect } from "vite";
import { settings, song, parse } from "../src/shared/rig.ts";
import { query } from "./providers.ts";
import { search, tracklist } from "./search.ts";
import { patchPrompt } from "./prompt.ts";
import { z } from "zod";
export const api =
  (env: Record<string, string>): Connect.NextHandleFunction =>
  async (req, res, next) => {
    const url = new URL(req.url!, "http://localhost");
    if (!url.pathname.startsWith("/api/")) return next();
    res.setHeader("Content-Type", "application/json");
    try {
      if (
        !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || "") ||
        (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
      )
        throw Error("Local requests only");
      if (url.pathname === "/api/tracks") {
        const { id, artist, title } = z
          .object({
            id: z.coerce.number().int().positive().optional(),
            artist: z.string().trim().optional(),
            title: z.string().trim().optional(),
          })
          .parse(Object.fromEntries(url.searchParams));
        return res.end(JSON.stringify(await tracklist(id, artist, title)));
      }
      if (url.pathname === "/api/search")
        return res.end(JSON.stringify(await search(url.searchParams.get("q") || "")));
      if (
        url.pathname !== "/api/generate" ||
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json"
      )
        throw Error("Invalid request");
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10000) throw Error("Request too large");
      }
      const { track, config } = z
        .object({ track: song.omit({ art: true }), config: settings })
        .parse(JSON.parse(body));
      const raw = await query(config, patchPrompt(track), env);
      try {
        res.end(JSON.stringify(parse(raw)));
      } catch (e) {
        throw Error(
          e instanceof Error && e.message.startsWith("Invalid ")
            ? e.message
            : "Incomplete patch from " + config.provider + ". Retry or change model.",
        );
      }
    } catch (e) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: e instanceof Error ? e.message : "Request failed" }));
    }
  };
