import Image from "next/image";
import { BookLink, Brand } from "@/components/brand.tsx";
import { Demo } from "./demo.tsx";
import type { Firm } from "./firms.ts";
import { ServiceVan } from "./service-van.tsx";
import "./dispatch.css";

export function DispatchPage({ firm }: { firm: Firm }) {
  return (
    <div className={`dispatch ${firm.id}`} id="start">
      <a className="skip" href="#demo">
        Skip to demo
      </a>
      <header>
        <div className="wrap dispatch-header">
          <Brand />
          <span aria-hidden="true" className="partner-cross">
            ×
          </span>
          <Image
            alt={firm.name}
            className="partner-logo"
            height={54}
            loading="eager"
            src={firm.logo}
            unoptimized
            width={165}
          />
          <BookLink dispatch />
        </div>
      </header>
      <main className="wrap">
        <div className="dispatch-hero">
          <p className="byline">
            Built for <strong>{firm.name}</strong> by Amartya, Decocereus
          </p>
          <h1>
            {firm.headline[0]} <em>{firm.headline[1]}</em>
          </h1>
          <p className="problem">{firm.problem}</p>
        </div>
        <Demo firm={firm}>
          <ServiceVan firm={firm} />
        </Demo>
        <section className="dispatch-close" id="your-team">
          <div>
            <h2>
              What changes for <em>your team?</em>
            </h2>
            <BookLink dispatch />
          </div>
          <div>
            <h3>Today</h3>
            <p>{firm.manual}</p>
            <h3>With the assistant</h3>
            <p>{firm.automatic}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
