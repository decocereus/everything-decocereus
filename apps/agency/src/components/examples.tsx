import { Tabs } from "@base-ui/react/tabs";
import { EXAMPLES } from "@/lib/content.ts";
import { TOOLS } from "@/lib/tools.ts";
import { Artwork } from "./artwork.tsx";

type Example = (typeof EXAMPLES)[number];

function Avatar({ id }: Readonly<{ id: Example["id"] }>) {
  if (id === "team") {
    return (
      <>
        <Artwork name="leo" />
        <Artwork name="sarah" />
      </>
    );
  }
  if (id === "shop") {
    return <Artwork name="owner" />;
  }
  return <Artwork name={id === "maker" ? "creator" : "artist"} />;
}

function Output({ item }: Readonly<{ item: Example }>) {
  return (
    <div className="output">
      <h4>{item.display}</h4>
      <dl>
        {item.rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {typeof value === "string" ? (
                value
              ) : (
                <>
                  <span className="normal">{value[0]}</span>
                  <span className="alternate">{value[1]}</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <label className="condition">
        <input type="checkbox" />
        <i aria-hidden="true" />
        {item.option}
      </label>
      <div aria-live="polite" className="decision">
        <span className="normal">{item.normal}</span>
        <span className="alternate">{item.changed}</span>
      </div>
    </div>
  );
}

export function Examples() {
  return (
    <div className="wrap">
      <div className="split-head">
        <h2>
          What I can <em>build for you.</em>
        </h2>
        <p>
          I work with the tools you already use. That might be a spreadsheet,
          the till in your shop or software built just for you. The apps below
          are just examples.
        </p>
      </div>
      <Tabs.List aria-label="Choose a business" className="people">
        {EXAMPLES.map((item) => (
          <Tabs.Tab key={item.id} value={item.id}>
            <span className={`avatar ${item.id}`}>
              <Avatar id={item.id} />
            </span>
            {item.name}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <div className="cases">
        {EXAMPLES.map((item) => (
          <Tabs.Panel hidden={false} keepMounted key={item.id} value={item.id}>
            <div className="description">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <p>{item.how}</p>
              <div className="apps">
                {item.tools.map((id) => {
                  const tool = TOOLS[id];
                  return (
                    <span key={id}>
                      <svg
                        aria-hidden="true"
                        fill={tool.color}
                        viewBox="0 0 24 24"
                      >
                        <path d={tool.path} />
                      </svg>
                      {tool.name}
                    </span>
                  );
                })}
              </div>
            </div>
            <Output item={item} />
          </Tabs.Panel>
        ))}
      </div>
    </div>
  );
}
