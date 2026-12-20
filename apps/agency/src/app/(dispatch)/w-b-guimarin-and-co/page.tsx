import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, guimarin } from "../firms.ts";

export const metadata = dispatchMetadata(guimarin);

export default function Page() {
  return <DispatchPage firm={guimarin} />;
}
