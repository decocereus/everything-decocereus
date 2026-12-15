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
          <div>
            <p className="byline">
              Built for <strong>{firm.name}</strong> by Amartya, Decocereus
            </p>
            <h1>
              {firm.headline[0]}
              <br />
              <em>{firm.headline[1]}</em>
            </h1>
            <p className="problem">{firm.problem}</p>
          </div>
          <ServiceVan firm={firm} />
        </div>
        <Demo firm={firm} />
        <section className="dispatch-close split-head">
          <div>
            <h2>
              How would this work <em>on your board?</em>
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
