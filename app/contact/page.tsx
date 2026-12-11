import { Contact } from "@/components/contact";
import { getContent } from "@/lib/content";
export const metadata = {
  title: "Contact",
  alternates: { canonical: "/contact/" },
};
export default async function ContactPage() {
  const { projects, settings } = await getContent();
  return (
    <main id="main" className="standalone-contact">
      <h1 className="sr-only">{settings.labels.contact}</h1>
      <Contact projects={projects} />
    </main>
  );
}
