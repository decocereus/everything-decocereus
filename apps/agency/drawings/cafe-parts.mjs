// Splits the flat café drawing into the pieces that stand on the model: wall, people, labels, cat and bag.
import { readFileSync } from "node:fs";

const TAG = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
const ATTRIBUTE = /([a-zA-Z-]+)="([^"]*)"/g;
const COMMENT = /<!--[\s\S]*?-->/g;
const INDENTATION = /\n[ \t]*/g;
const CHAIR = /<use(?=[^>]*href="#chair")[^>]*\/>/g;

// Direct children of an element, each with its attributes and source.
function children(xml) {
  const found = [];
  let depth = 0;
  let start = 0;
  let open;
  for (const match of xml.matchAll(TAG)) {
    const [text, closing, tag, attributes, empty] = match;
    if (!closing) {
      if (depth === 0) {
        start = match.index;
        open = {
          attributes: Object.fromEntries(
            Array.from(attributes.matchAll(ATTRIBUTE), (a) => [a[1], a[2]])
          ),
          tag,
        };
      }
      depth += 1;
    }
    if (closing || empty) {
      depth -= 1;
      if (depth === 0) {
        found.push({
          ...open,
          xml: xml.slice(start, match.index + text.length),
        });
      }
    }
  }
  return found;
}
const inside = (xml) => xml.slice(xml.indexOf(">") + 1, xml.lastIndexOf("</"));

// The counter replaces the tables and chairs in the flat drawing.
const TABLES = new Set([
  "translate(-20 410)",
  "translate(381 447)",
  "translate(852 445)",
  "translate(1240 448)",
]);
function withoutFurniture(scene) {
  let xml = scene.xml.replace(CHAIR, "");
  for (const child of children(inside(xml))) {
    if (TABLES.has(child.attributes.transform)) {
      xml = xml.replace(child.xml, "");
    }
  }
  return xml;
}

export function readCafe(file) {
  const source = readFileSync(file, "utf8")
    .replace(COMMENT, "")
    .replace(INDENTATION, " ");
  const all = children(inside(source));
  const has = (item, name) =>
    (item.attributes.class ?? "").split(" ").includes(name);
  const scene = (name) =>
    withoutFurniture(all.find((item) => has(item, `scene-${name}`)));
  const first = all.findIndex((item) => has(item, "scene-shop"));
  const hidden = new Set(["defs", "title", "desc"]);
  return {
    defs: inside(all.find((item) => item.tag === "defs").xml),
    loose: all
      .slice(first + 1)
      .filter((item) => !(item.attributes.class ?? "").includes("scene-")),
    people: Object.fromEntries(
      ["shop", "maker", "artist", "team"].map((name) => [name, scene(name)])
    ),
    wall: all.slice(0, first).filter((item) => !hidden.has(item.tag)),
  };
}
