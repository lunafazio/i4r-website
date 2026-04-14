import { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { Leadership } from "@/components/about/leadership";
import { Board } from "@/components/about/board";
import { Scientists } from "@/components/about/scientists";
import { Fellows } from "@/components/about/fellows";
import { sanityFetch } from "@/sanity/lib/client";
import { TEAM_BY_ROLE, ALL_FELLOWS, ABOUT_PAGE } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about the Institute for Replication, our mission, leadership, and fellows.",
};

interface SanityTeamMember {
  name: string;
  role: "leadership" | "board" | "scientist";
  jobTitle: string;
  institution: string;
  url?: string;
  photo?: string;
}

interface SanityFellow {
  name: string;
  institution: string;
  url?: string;
}

interface SanityAboutPage {
  mainHeading?: string;
  introParagraph?: string;
  secondaryParagraph?: string;
}

export default async function AboutPage() {
  const [teamMembers, fellows, aboutData] = await Promise.all([
    sanityFetch<SanityTeamMember[]>({
      query: TEAM_BY_ROLE,
      tags: ["teamMember"],
    }),
    sanityFetch<SanityFellow[]>({ query: ALL_FELLOWS, tags: ["fellow"] }),
    sanityFetch<SanityAboutPage | null>({
      query: ABOUT_PAGE,
      tags: ["aboutPage"],
    }),
  ]);

  const leadership = teamMembers
    .filter((m) => m.role === "leadership")
    .map((m) => ({
      name: m.name,
      title: m.jobTitle,
      institution: m.institution,
      url: m.url,
      photo: m.photo,
    }));

  const board = teamMembers
    .filter((m) => m.role === "board")
    .map((m) => ({
      name: m.name,
      title: m.jobTitle,
      institution: m.institution,
      url: m.url,
      photo: m.photo,
    }));

  const scientists = teamMembers
    .filter((m) => m.role === "scientist")
    .map((m) => ({
      name: m.name,
      title: m.jobTitle,
      institution: m.institution,
      url: m.url,
      photo: m.photo,
    }));

  const mainHeading = aboutData?.mainHeading ?? "About I4R";
  const introParagraph =
    aboutData?.introParagraph ??
    "The Institute for Replication (I4R) is an international organization dedicated to improving the credibility of science. We coordinate systematic reproductions and replications of important empirical research in the social sciences, with a focus on economics.";
  const secondaryParagraph =
    aboutData?.secondaryParagraph ??
    "Founded with the conviction that transparent, reproducible research is essential for scientific progress, I4R brings together a global network of researchers committed to verifying and building upon existing findings.";

  return (
    <>
      <Section bg="cream" className="py-28">
        <div className="max-w-3xl">
          <h1>{mainHeading}</h1>
          <p className="mt-6 text-lg text-slate leading-relaxed">
            {introParagraph}
          </p>
          <p className="mt-4 text-muted leading-relaxed">
            {secondaryParagraph}
          </p>
        </div>
      </Section>

      <Section>
        <h2 className="mb-8">Leadership</h2>
        <Leadership members={leadership} />
      </Section>

      {board.length > 0 && (
        <Section bg="cream">
          <h2 className="mb-8">Board of Directors</h2>
          <Board members={board} />
        </Section>
      )}

      {scientists.length > 0 && (
        <Section>
          <h2 className="mb-8">Research Scientists</h2>
          <Scientists members={scientists} />
        </Section>
      )}

      <Section bg="cream">
        <h2 className="mb-2">Our Contributors</h2>
        <p className="text-muted mb-8">
          Researchers and academics who contribute to our mission of advancing
          replication science
        </p>
        <Fellows fellows={fellows} />
      </Section>
    </>
  );
}
