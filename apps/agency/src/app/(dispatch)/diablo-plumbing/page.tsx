import { DispatchPage } from "../dispatch-page.tsx";
import { diablo, dispatchMetadata } from "../firms.ts";

export const metadata = dispatchMetadata(diablo);

export default function Page() {
  return <DispatchPage firm={diablo} />;
}
