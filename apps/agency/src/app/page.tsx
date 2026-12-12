import { Tabs } from "@base-ui/react/tabs";
import { Artwork } from "@/components/artwork.tsx";
import { BookLink, Brand } from "@/components/brand.tsx";
import { Examples } from "@/components/examples.tsx";
import { Experience } from "@/components/experience.tsx";
import { Header } from "@/components/header.tsx";
import { OrderDemo } from "@/components/order-demo.tsx";
import { CHAPTERS, FAQ, STEPS } from "@/lib/content.ts";
import { LINKS, SITE } from "@/lib/site.ts";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": SITE.url,
      "@type": "ProfessionalService",
      areaServed: ["US", "GB"],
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

function Story() {
  return (
    <div className="stage" data-cleared="false" data-stage="0">
      <div className="intro">
        {CHAPTERS.map((chapter, index) => {
          const Title = index === 0 ? "h1" : "h2";
          return (
            <div
              aria-hidden={index !== 0}
              data-weight={chapter.weight}
              key={chapter.heading}
            >
              <Title>
                {chapter.heading}
                <em>{chapter.emphasis}</em>
              </Title>
              <p>{chapter.copy}</p>
            </div>
          );
        })}
      </div>
      <section
        aria-label="Daybreak Café. On phones swipe sideways to explore the room."
        className="pan"
      >
        <div className="lens">
          <Artwork name="cafe" />
        </div>
      </section>
    </div>
  );
}

function Process() {
  return (
    <section className="work section" id="process">
      <div className="wrap work-grid">
        <div className="machine-copy">
          <h2>
            From the first call to <em>handover.</em>
          </h2>
          <p>
            I’ll work out which parts of the job should run automatically, which
            decisions need your judgment and where the biggest savings are.
          </p>
          <p>
            If the right software already exists, I’ll recommend it and set it
            up. If the job calls for a custom system, I’ll build it from
            scratch.
          </p>
          <BookLink />
        </div>
        <ol className="process-list">
          {STEPS.map((step) => (
            <li key={step.title}>
              <div>
                <b>{step.title}</b>
                <small>{step.when}</small>
              </div>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about section" id="about">
      <div className="wrap">
        <div className="aboutTop">
          <div className="portrait">
            <Artwork name="consultant" />
          </div>
          <div className="bio">
            <h2>
              I’m <em>Amartya Singh.</em>
            </h2>
            <p>
              I’ll sit down with you, get to know your business and find where
              you’re losing time or money. Within two days, I’ll come back with
              options and tell you which one I’d choose and why.
            </p>
            <p>
              I started as an engineer at Amadeus in London, building software
              for airport operations. I’m the one who’ll build your system, test
              it and help you settle in once it’s running.
            </p>
            <div className="links">
              {LINKS.map((link) => (
                <a
                  href={link.href}
                  key={link.href}
                  rel="noopener"
                  target="_blank"
                >
                  {link.label} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
        <h3 className="stats-title">My engineering work</h3>
        <div className="stats">
          <p>
            <strong>20+</strong>airlines used the app I worked on at Amadeus
          </p>
          <p>
            <strong>19% to 3%</strong>failure rate on systems I built
          </p>
          <p>
            <strong>60,000+</strong>downloads of developer tools I built
          </p>
        </div>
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
      <a className="skip" href="#examples">
        Skip to examples
      </a>
      <Header />
      <main id="start">
        <Experience examples={<Examples />} story={<Story />} />
        <OrderDemo>
          <Artwork name="order" />
        </OrderDemo>
        <Process />
        <About />
        <Questions />
        <section className="closing">
          <div className="wrap">
            <div>
              <h2>
                Let’s talk <em>about your work.</em>
              </h2>
              <p>
                You don’t need a brief or a list of requirements. Tell me what’s
                frustrating you and I’ll take it from there.
              </p>
              <div className="links">
                <BookLink />
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </div>
            </div>
            <Artwork name="cup" />
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <button aria-pressed="false" id="motion" type="button">
            Reduce motion
          </button>
          <a href={SITE.x.url} rel="noopener" target="_blank">
            {SITE.x.handle} ↗
          </a>
        </div>
      </footer>
    </>
  );
}
