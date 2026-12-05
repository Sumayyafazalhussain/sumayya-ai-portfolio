import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { person, hero, seo } from "@/data/site";
import { sfSvg } from "@/lib/sf";

export const alt = seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview: carbon, Pearl name, the Flame → Tangerine headline accent and the SF lettermark. No photograph. */
export default async function Image() {
  const serif = await readFile(join(process.cwd(), "public/fonts/InstrumentSerif-Regular.ttf"));
  const mark = `data:image/svg+xml;base64,${Buffer.from(sfSvg({ width: 132 })).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "#171819",
          backgroundImage: "radial-gradient(circle at 85% 15%, rgba(216,77,39,0.32), transparent 50%)",
          color: "#F5EDE1",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={132} height={77} alt="" />
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, color: "#D4CDC3", letterSpacing: 3 }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: "#F18A45" }} />
            {hero.availability.toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 22, color: "#F18A45", letterSpacing: 5 }}>{hero.role.toUpperCase()}</div>
          <div style={{ marginTop: 18, fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>{person.name}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 64, fontFamily: "Instrument Serif" }}>
            <span>{hero.headline.before}</span>
            <span style={{ color: "#F18A45", fontStyle: "italic" }}>{hero.headline.accent}</span>
            <span>{hero.headline.after}</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#D4CDC3" }}>
          <span>{hero.subline}</span>
          <span>{person.location}</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Instrument Serif", data: serif, style: "normal", weight: 400 }] },
  );
}
