import { BuilderWithPages } from "@/app/platform/builder-with-pages";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <main data-testid="main-page" className="flex flex-col h-dvh">
      <BuilderWithPages />
    </main>
  );
}
