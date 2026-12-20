import Image from "next/image";
import type { CSSProperties } from "react";
import { Brand } from "@/components/brand.tsx";
import { Demo } from "./demo.tsx";
import { DispatchBookLink } from "./dispatch-book-link.tsx";
import { DispatchTracker } from "./dispatch-tracker.tsx";
import type { Firm } from "./firms.ts";
import { sceneArt } from "./scene-art.ts";
import "./dispatch.css";

export function DispatchPage({ firm }: { firm: Firm }) {
  const [width, height] = firm.logoSize;
  const colors = {
    "--stage": firm.stage,
    "--wall": firm.wall,
  } as CSSProperties;
  return (
    <div className={`dispatch ${firm.id}`} id="start" style={colors}>
      <DispatchTracker firmSlug={firm.slug} />
      <a className="skip" href="#demo">
        Skip to demo
      </a>
      <header>
        <div className="mast">
          <div className="pair">
            <Brand />
            <span aria-hidden="true" className="cross">
              ×
            </span>
            <Image
              alt={firm.name}
              className={`partner ${firm.mark}`}
              height={height}
              loading="eager"
              src={firm.logo}
              unoptimized
              width={width}
            />
          </div>
          <DispatchBookLink firmSlug={firm.slug} placement="header" />
        </div>
      </header>
      <main>
        <h1 className="sr-only">Dispatch demo for {firm.name}</h1>
        <Demo art={sceneArt(firm)} firm={firm}>
          <section className="split" id="your-team">
            <div>
              <h2>Today</h2>
              <p>{firm.today}</p>
            </div>
            <div>
              <h2>
                With this <em>running</em>
              </h2>
              <p>{firm.running}</p>
            </div>
          </section>
        </Demo>
        <section className="invite wrap">
          <p>Want to see this hooked up to your real board?</p>
          <DispatchBookLink firmSlug={firm.slug} placement="footer" />
        </section>
      </main>
    </div>
  );
}
