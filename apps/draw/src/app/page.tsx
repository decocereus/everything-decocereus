import { BoardList } from "@/components/board-list.tsx";

// Static, so it never waits for a server to start. The API checks the session.
export default function Home() {
  return <BoardList />;
}
