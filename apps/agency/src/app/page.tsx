import { Tabs } from "@base-ui/react/tabs";
import { Artwork, drawingUrl } from "@/components/artwork.tsx";
import { BookLink } from "@/components/brand.tsx";
import { Cafe } from "@/components/cafe.tsx";
import { AppsBoard, Live, Timeline } from "@/components/figures.tsx";
import { Header } from "@/components/header.tsx";
import { FAQ, HELP } from "@/lib/content.ts";
import { LINKS, SITE } from "@/lib/site.ts";
import { TOOLS } from "@/lib/tools.ts";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": SITE.url,
      "@type": "ProfessionalService",
      areaServed: "Worldwide",
      description: SITE.description,
      email: SITE.email,
      founder: {
        "@type": "Person",
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "King's College London",
        },
        name: "Amartya Singh",
        sameAs: LINKS.map((link) => link.href),
      },
      image: `${SITE.url}/opengraph-image.png`,
      name: SITE.name,
      url: SITE.url,
    },
    {
      "@type": "Service",
      description: SITE.description,
      name: SITE.title,
      provider: { "@id": SITE.url },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        acceptedAnswer: {
          "@type": "Answer",
          text: `${item.headline} ${item.answer}`,
        },
        name: item.question,
      })),
    },
  ],
};

function Hero() {
  return (
    <Cafe drawing={<Artwork name="cafe-model" />}>
      <h1>
        I build AI into the business <em>you already run.</em>
      </h1>
      <p>
        <span>
          I set up or build the tool that takes over your routine work.
        </span>{" "}
        <span>If you already have an AI system, I’ll make it better.</span>
      </p>
      <div className="act">
        <BookLink button />
        <div className="who">
          {/* biome-ignore lint/performance/noImgElement: a small inline drawing, nothing to optimize. */}
          <img alt="" height={46} src={drawingUrl("consultant")} width={46} />
          <span>
            <b>Amartya Singh</b>
            I’ll plan it, build it and look after it
          </span>
        </div>
      </div>
    </Cafe>
  );
}

function Help() {
  return (
    <section className="paper section" id="what">
      <div className="wrap">
        <h2>
          Three ways I <em>can help.</em>
        </h2>
        <ul className="help">
          {HELP.map((item) => (
            <li key={item.drawing}>
              <Live>
                <Artwork name={item.drawing} />
              </Live>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <p className="eg">{item.examples}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Apps() {
  return (
    <section className="apps section" id="apps">
      <div className="wrap">
        <div className="split-head">
          <h2>
            Keep the software <em>you know.</em>
          </h2>
          <p>
            I connect AI to the tools your team already uses. These are
            examples. Tell me what you use and I’ll check what’s possible.
          </p>
        </div>
        <AppsBoard names={Object.values(TOOLS).map((tool) => tool.name)}>
          <Artwork name="board" />
        </AppsBoard>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about section" id="about">
      <div className="wrap aboutTop">
        <div className="portrait">
          <Artwork name="consultant" />
        </div>
        <div className="bio">
          <h2>
            I’m <em>Amartya Singh.</em>
          </h2>
          <p>
            I’ve spent the last four years working on software that people rely
            on to book rooms, take payments and move money.
          </p>
          <p>
            Now I want to use what I’ve learned to help businesses put AI to
            work.
          </p>
          <p>
            I help teams figure out where they’re losing time or money and what
            we can do about it. Sometimes that means building something from
            scratch around the way their business works. Other times, it’s as
            simple as setting up the right tools.
          </p>
          <div className="links">
            {LINKS.map((link) => (
              <a
                aria-label={link.icon === "x" ? "Twitter (X)" : undefined}
                href={link.href}
                key={link.href}
                rel="noopener"
                target="_blank"
              >
                <Artwork name={link.icon} />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="process section" id="process">
      <div className="wrap">
        <h2>
          From the first call to <em>handover.</em>
        </h2>
        <Timeline>
          <Artwork name="ruler" />
        </Timeline>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className="section paper" id="faq">
      <div className="wrap">
        <h2>
          Before you <em>book.</em>
        </h2>
        <Tabs.Root className="qgrid" defaultValue={0} orientation="vertical">
          <Tabs.List
            aria-label="Frequently asked questions"
            className="questions"
          >
            {FAQ.map((item, index) => (
              <Tabs.Tab key={item.question} value={index}>
                {item.question}
                <span aria-hidden="true">→</span>
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <div className="answers">
            {FAQ.map((item, index) => (
              <Tabs.Panel
                hidden={false}
                keepMounted
                key={item.question}
                value={index}
              >
                <h3>{item.headline}</h3>
                <p>{item.answer}</p>
              </Tabs.Panel>
            ))}
          </div>
        </Tabs.Root>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Static escaped JSON-LD from the visible content.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      <a className="skip" href="#what">
        Skip to what I do
      </a>
      <Header />
      <main id="start">
        <Hero />
        <Help />
        <Apps />
        <About />
        <Process />
        <Questions />
        <section className="closing">
          <div className="wrap">
            <div>
              <h2>
                Let’s talk <em>about your work.</em>
              </h2>
              <p>
                Tell me what’s taking too long or going wrong. I’ll tell you
                whether AI is the right fix.
              </p>
              <div className="links">
                <BookLink button />
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </div>
            </div>
            <Artwork name="cup" />
          </div>
        </section>
      </main>
    </>
  );
}
