import { site } from "@/content/site";
import { Hero } from "@/components/hero";
import {
  AboutSection,
  ContactSection,
  ProcessSection,
  ServicesSection,
  ShowreelSection,
  SkillsMarquee,
  WorkSection,
} from "@/components/sections";
import { JsonLd } from "@/components/json-ld";
import { ProductFeature } from "@/components/product-feature";
import { products } from "@/content/products";
import { ThreeDSection } from "@/components/three-d-section";
import { GraphicDesignSection } from "@/components/graphic-design-section";
import { publishedProjects } from "@/content/projects";

export default function Home() {
  const sameAs = [site.social.linkedin, site.social.instagram, site.social.x, site.social.vimeo, site.social.youtube].filter(
    Boolean,
  );
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": `${site.url}/#person`,
            name: site.name,
            jobTitle: site.jobTitle,
            url: site.url,
            email: `mailto:${site.social.email}`,
            ...(site.social.phone ? { telephone: `+${site.social.phone}` } : {}),
            sameAs,
            knowsAbout: [...site.about.strengths],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: `${site.name} — Portfolio`,
            url: site.url,
            author: { "@id": `${site.url}/#person` },
          },
        ]}
      />
      <Hero />
      <ShowreelSection />
      <SkillsMarquee />
      <WorkSection />
      <ThreeDSection projects={publishedProjects.filter((p) => p.categories.includes("3D Animation"))} />
      <GraphicDesignSection projects={publishedProjects.filter((p) => p.kind === "design")} limit={8} />
      {products.map((p) => (
        <ProductFeature key={p.slug} p={p} />
      ))}
      <AboutSection />
      <ServicesSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}
