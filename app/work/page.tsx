import { Portfolio } from "@/components/portfolio";
import { getContent } from "@/lib/content";
export const metadata = { title: "Work", alternates: { canonical: "/work/" } };
export default async function WorkPage() {
  const { projects } = await getContent();
  return (
    <main id="main" className="standalone-work">
      <Portfolio projects={projects} workOnly />
    </main>
  );
}
