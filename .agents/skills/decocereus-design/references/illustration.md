# Illustration

Everything we draw belongs to Daybreak, a small café whose work runs along a counter. Use it to show a mechanism, never as decoration.

## Two kinds of drawing, one line

- **Objects** are solid. Draw them with `kit/model.mjs`: fixed camera, a light top, a flat front, a darker right side with dots, and one navy outline. `node kit/example.mjs out.svg` makes a working example.
- **People, the cat and the cup** are flat drawings from `apps/agency/src/assets`. They stand in the scene like cutouts. Reuse them. Don't redraw a face, and don't make a new one from another image generator.

Never mix cameras in one figure. Never use the kit's dark line-art theme, stock icons, 3D renders or gradients.

## Cast

| Who | What they are for |
| --- | --- |
| **The machine** | AI doing the work. Cream box, two reels for eyes. It smiles when it works and frowns when it isn't sure |
| **The cat** | The odd case. It turns up where it shouldn't, and the machine asks a person |
| **Leo, Sarah, the shop owner, the dispatcher, the founder** | People with work to do. They look relieved because work got done, not because of magic |
| **Amartya** | Glasses, beard, navy hair. Appears when something is being set up or explained |
| **The smiling cup** | The end of something: a finished timeline, a closing section |

The machine is the mascot. It never has arms, talks at length or replaces a person at the counter. Its longest line so far is "That's not an order."

## Meaning

- Paper with lines is work waiting. Paper with an orange tick is work done.
- An orange box is where work enters or leaves. The blue "Needs you" tray is where a person decides.
- A receipt coming out of the machine means it finished.

Keep these the same everywhere. They let one picture explain the next.

## Drawing rules

- Outline 3.25 at the kit's scale, inner lines 2.4 to 2.8. Don't let a figure shrink until its outline is under 1px.
- Stand objects on a plinth or the counter. Nothing floats, except a part being lifted for a reason.
- Paint back to front, then left to right. If two parts overlap wrongly, change the order.
- Paper, cream, cobalt, sky, navy and orange only. Real product logos keep their own colors.
- Words on objects are short and real: "Orders", "Done", "Needs you". Set them in Geist 600 on the object's own face.
- One idea per figure. If it needs a caption to be understood, choose another object.
- Give every figure an `aria-label` that says what it shows. Keep SVG IDs unique on the page.
