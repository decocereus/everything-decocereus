import { Parts, Swatches } from "@/components/try-it.tsx";
import { COLORS, FILES, TYPE, VOICE } from "@/lib/brand.ts";
import { CAST, HERO, WAITING } from "@/lib/figures.ts";

function Figure({ art }: Readonly<{ art: string }>) {
  return (
    <div
      className="figure"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG drawn at build time by the brand kit in this repository.
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
}

function Mark() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 40 40">
      <path
        d="M32 1v21a13 13 0 1 1-13-13h6"
        stroke="currentColor"
        strokeWidth="5.7"
      />
      <path
        d="M25 15v7a6 6 0 1 1-6-6h1"
        stroke="currentColor"
        strokeWidth="4.2"
      />
      <circle cx="24.5" cy="4" fill="#ff8a48" r="3" />
    </svg>
  );
}

const SECTIONS = ["Color", "Type", "Parts", "Drawings", "Tools", "Voice"];

export default function Design() {
  return (
    <>
      <a className="skip" href="#color">
        Skip to the design system
      </a>
      <header>
        <div className="wrap mast">
          <a className="brand" href="https://agents.decocereus.com">
            <Mark />
            decocereus
          </a>
          <nav aria-label="Sections">
            {SECTIONS.map((name) => (
              <a href={`#${name.toLowerCase()}`} key={name}>
                {name}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>
              The decocereus{" "}
              <em className="underline-stroke">design system.</em>
            </h1>
            <p>
              The colors, type, parts and drawings behind every site and tool I
              make.
            </p>
            <Figure art={HERO} />
          </div>
        </section>

        <section className="milk" id="color">
          <div className="wrap">
            <div className="head">
              <h2>
                Six <em className="underline-stroke">solid colors.</em>
              </h2>
              <p>
                No gradients and no gray shadows. On orange, always write in
                ink. Click a color to copy it.
              </p>
            </div>
            <Swatches colors={COLORS} />
          </div>
        </section>

        <section id="type">
          <div className="wrap">
            <div className="head">
              <h2>
                One typeface, <em className="underline-stroke">set tight.</em>
              </h2>
              <p>
                Geist for words and Geist Mono for numbers. Each big heading
                gets one orange stroke, under its last few words.
              </p>
            </div>
            <dl className="type">
              {TYPE.map((item) => (
                <div key={item.role}>
                  <dt>
                    {item.role}
                    <code>{item.spec}</code>
                  </dt>
                  <dd
                    style={{
                      fontSize: item.size,
                      fontWeight: item.weight,
                      letterSpacing: item.tracking,
                    }}
                  >
                    {item.sample}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="milk" id="parts">
          <div className="wrap">
            <div className="head">
              <h2>
                Parts you <em className="underline-stroke">can press.</em>
              </h2>
              <p>
                Navy outline, solid edge, no blur. Try them. They behave the
                same in every product.
              </p>
            </div>
            <Parts />
          </div>
        </section>

        <section className="cobalt" id="drawings">
          <div className="wrap">
            <div className="head">
              <h2>
                Every drawing shows{" "}
                <em className="underline-stroke">work happening.</em>
              </h2>
              <p>
                The little machine is the AI. What it’s doing always means the
                same thing.
              </p>
            </div>
            <ul className="cast">
              {CAST.map((item) => (
                <li key={item.title}>
                  <Figure art={item.art} />
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="tools">
          <div className="wrap">
            <div className="head">
              <h2>
                Quieter <em className="underline-stroke">inside a tool.</em>
              </h2>
              <p>
                Thin lines, small headings and one button. The machine only
                shows up when there’s nothing else to see.
              </p>
            </div>
            <div className="window">
              <div className="bar">
                <b>Replies</b>
                <span>0 new</span>
              </div>
              <div className="empty">
                <Figure art={WAITING} />
                <div>
                  <h3>No replies yet</h3>
                  <p>New replies show up here.</p>
                  <button className="btn small" type="button">
                    View sent emails
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="milk" id="voice">
          <div className="wrap">
            <h2>
              Write it <em className="underline-stroke">how you’d say it.</em>
            </h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Rule</th>
                  <th scope="col">Write</th>
                  <th scope="col">Don’t write</th>
                </tr>
              </thead>
              <tbody>
                {VOICE.map((item) => (
                  <tr key={item.why}>
                    <th scope="row">{item.why}</th>
                    <td>{item.yes}</td>
                    <td className="no">{item.no}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="closing">
          <div className="wrap">
            <h2>
              Build the <em className="underline-stroke">next one.</em>
            </h2>
            <p>
              The full rules and files are on GitHub. Coding agents in the
              repository read the same ones.
            </p>
            <div className="row">
              {FILES.map((file) => (
                <a className="btn" href={file.href} key={file.href}>
                  {file.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
