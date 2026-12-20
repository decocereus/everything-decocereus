import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, rock } from "../firms.ts";

export const metadata = dispatchMetadata(rock);

export default function Page() {
  return <DispatchPage firm={rock} />;
}
