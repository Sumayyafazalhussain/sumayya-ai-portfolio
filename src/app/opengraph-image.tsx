import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { person, hero, seo } from "@/data/site";
import { sfhSvg } from "@/lib/sfh";

export const alt = seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview: burgundy, SFH particle monogram, cream serif name, dusty-pink subline, portrait in a blush arch. */
export default async function Image() {
  const [portrait, serif] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/og-portrait.png")),
    readFile(join(process.cwd(), "public/fonts/InstrumentSerif-Regular.ttf")),
  ]);
  const src = `data:image/png;base64,${portrait.toString("base64")}`;
  const logo = `data:image/svg+xml;base64,${Buffer.from(sfhSvg({ color: "#F6EFE6", id: "og", size: 120 })).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#4A1420",
          backgroundImage: "radial-gradient(circle at 80% 15%, rgba(217,166,169,0.22), transparent 45%)",
          color: "#F6EFE6",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 21, color: "#D9BEBD", letterSpacing: 3 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={120} height={120} alt="" style={{ marginLeft: -14 }} />
            <div style={{ width: 10, height: 10, borderRadius: 10, background: "#D9A6A9" }} />
            {hero.availability.toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 8, fontSize: 100, fontFamily: "Instrument Serif", lineHeight: 0.95 }}>
            <span>{person.nameLines[0]}</span>
            <span>{person.nameLines[1]}</span>
          </div>
          <div style={{ marginTop: 30, fontSize: 32, color: "#F6EFE6" }}>{hero.role}</div>
          <div style={{ marginTop: 10, fontSize: 34, fontFamily: "Instrument Serif", color: "#D9A6A9" }}>{hero.subline}</div>
          <div style={{ marginTop: 30, width: 200, height: 3, borderRadius: 3, background: "#D9A6A9" }} />
        </div>
        <div
          style={{
            position: "absolute",
            right: 60,
            bottom: 0,
            width: 360,
            height: 470,
            borderRadius: "180px 180px 0 0",
            background: "linear-gradient(180deg, #EBCBC9 0%, #D9A6A9 60%, #B97C82 100%)",
            display: "flex",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={376} height={470} style={{ marginLeft: -8 }} alt="" />
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Instrument Serif", data: serif, style: "normal", weight: 400 }] },
  );
}
