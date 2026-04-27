import { createFileRoute } from "@tanstack/react-router";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

// Module-level font cache — loaded once per server process
let fontData: ArrayBuffer | null = null;

async function loadFont(): Promise<ArrayBuffer> {
  if (fontData) return fontData;
  const res = await fetch(
    "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff"
  );
  fontData = await res.arrayBuffer();
  return fontData;
}

function h(
  type: string,
  props: Record<string, unknown> | null,
  ...children: unknown[]
): object {
  return {
    type,
    props: {
      ...(props ?? {}),
      children: children.length === 1 ? children[0] : children,
    },
  };
}

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const title = url.searchParams.get("title") ?? "bplean";
        const desc =
          url.searchParams.get("desc") ??
          "Learn SAP ABAP online — free, open-source, no SAP system required.";

        const font = await loadFont();

        const element = h(
          "div",
          {
            style: {
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: "60px",
              background: "linear-gradient(135deg, #0a2428 0%, #0d3038 60%, #0f3d4a 100%)",
              fontFamily: "Inter",
              position: "relative",
            },
          },
          // Decorative circle top-right
          h("div", {
            style: {
              position: "absolute",
              top: "-80px",
              right: "-80px",
              width: "400px",
              height: "400px",
              borderRadius: "50%",
              background: "rgba(79,184,178,0.08)",
            },
          }),
          h("div", {
            style: {
              position: "absolute",
              top: "30px",
              right: "30px",
              width: "180px",
              height: "180px",
              borderRadius: "50%",
              background: "rgba(79,184,178,0.05)",
            },
          }),
          // Kicker
          h(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "20px",
              },
            },
            h("div", {
              style: {
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#4fb8b2",
              },
            }),
            h(
              "span",
              {
                style: {
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#4fb8b2",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                },
              },
              "bplean"
            )
          ),
          // Title
          h(
            "div",
            {
              style: {
                fontSize: title.length > 40 ? "48px" : "60px",
                fontWeight: 700,
                color: "#e8f4f3",
                lineHeight: 1.15,
                marginBottom: "20px",
                maxWidth: "900px",
              },
            },
            title
          ),
          // Description
          h(
            "div",
            {
              style: {
                fontSize: "24px",
                color: "rgba(232,244,243,0.55)",
                maxWidth: "820px",
                lineHeight: 1.5,
              },
            },
            desc
          ),
          // Bottom strip
          h("div", {
            style: {
              position: "absolute",
              bottom: "0",
              left: "0",
              right: "0",
              height: "4px",
              background: "linear-gradient(90deg, #4fb8b2, #2e8e8a)",
            },
          })
        );

        const svg = await satori(element as any, {
          width: 1200,
          height: 630,
          fonts: [{ name: "Inter", data: font, weight: 400, style: "normal" }],
        });

        const resvg = new Resvg(svg, {
          fitTo: { mode: "width", value: 1200 },
        });
        const png = new Uint8Array(resvg.render().asPng());

        return new Response(png, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
          },
        });
      },
    },
  },
});
