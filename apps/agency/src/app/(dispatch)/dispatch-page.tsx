import Image from "next/image";
import { Brand } from "@/components/brand.tsx";
import { Demo } from "./demo.tsx";
import { DispatchBookLink } from "./dispatch-book-link.tsx";
import { DispatchTracker } from "./dispatch-tracker.tsx";
import type { Firm } from "./firms.ts";
import "./dispatch.css";

export function DispatchPage({ firm }: { firm: Firm }) {
  const [width, height] = firm.logoSize;
  return (
    <div className={`dispatch ${firm.id}`} id="start">
      <DispatchTracker firmSlug={firm.slug} />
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
            height={height}
            loading="eager"
            src={firm.logo}
            unoptimized
            width={width}
          />
          <DispatchBookLink firmSlug={firm.slug} placement="header" />
        </div>
      </header>
      <main className="wrap">
        <div className="dispatch-hero">
          <p className="byline">
            Built for <strong>{firm.name}</strong>
          </p>
          <h1>
            {firm.headline[0]} <em>{firm.headline[1]}</em>
          </h1>
        </div>
        <Demo firm={firm} />
        <section className="dispatch-close" id="your-team">
          <dl>
            <div>
              <dt>Today</dt>
              <dd>
                Your dispatcher takes the call, books the visit and texts the
                customer.
              </dd>
            </div>
            <div>
              <dt>Automated</dt>
              <dd>Your dispatcher only gets the jobs that need a decision.</dd>
            </div>
          </dl>
          <div className="invite">
            <p>Want to try this on your own board?</p>
            <DispatchBookLink firmSlug={firm.slug} placement="footer" />
          </div>
        </section>
      </main>
    </div>
  );
}
