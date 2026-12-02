import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { person, hero, seo } from "@/data/site";

export const alt = seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview in the AI Noir style: name, role, accent line, rim-lit portrait. */
export default async function Image() {
  const portrait = await readFile(join(process.cwd(), "src/assets/og-portrait.png"));
  const src = `data:image/png;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#08080A",
          backgroundImage:
            "radial-gradient(circle at 75% 20%, rgba(183,148,246,0.22), transparent 45%), radial-gradient(circle at 20% 0%, rgba(245,154,194,0.10), transparent 40%)",
          color: "#EDEDEF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: "#8E8E99", letterSpacing: 3 }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: "#F59AC2" }} />
            {hero.availability.toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 92, fontWeight: 700, lineHeight: 0.95, letterSpacing: -4 }}>
            <span>{person.nameLines[0]}</span>
            <span>{person.nameLines[1]}</span>
          </div>
          <div style={{ marginTop: 30, fontSize: 32, color: "#EDEDEF" }}>{hero.role}</div>
          <div style={{ marginTop: 12, fontSize: 22, color: "#8E8E99" }}>LLM Agents · RAG · Multi-Agent Systems</div>
          <div style={{ marginTop: 36, width: 220, height: 4, borderRadius: 4, background: "linear-gradient(90deg, #F59AC2, #B794F6)" }} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={400} height={500} style={{ position: "absolute", right: 40, bottom: 0 }} alt="" />
      </div>
    ),
    { ...size },
  );
}
