import { DispatchPage } from "../dispatch-page.tsx";
import { diablo, dispatchMetadata } from "../firms.ts";

export const metadata = dispatchMetadata(diablo, "diablo-plumbing");

export default function Page() {
  return <DispatchPage firm={diablo} />;
}
