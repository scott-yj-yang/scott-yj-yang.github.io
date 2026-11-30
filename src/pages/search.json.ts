import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { site, demos } from "@/data/site";

/**
 * The site search index (SearchDialog.astro loads it on first open). Built with
 * the site, so it never disagrees with the pages it points to.
 */
type Doc = { type: string; title: string; detail?: string; url: string; text?: string };

export const GET: APIRoute = async () => {
  const docs: Doc[] = [
    { type: "Page", title: "Home", url: "/", detail: "Virtual neuroscience: building virtual animals" },
    { type: "Page", title: "Research", url: "/research", detail: "Publications, software, talks and posters" },
    { type: "Page", title: "Photography", url: "/#photography", detail: "Photographs, above the landing" },
    { type: "Page", title: "Side Projects", url: "/projects", detail: "Tools, apps and interactive course demos" },
    { type: "Page", title: "Writing", url: "/writing", detail: "Posts" },
    { type: "Page", title: "CV", url: "/cv", detail: "Education, publications, presentations, experience" },
  ];

  for (const item of await getCollection("research-code", ({ data }) => !data.draft)) {
    docs.push({
      type: "Research",
      title: item.data.title,
      detail: item.data.blurb,
      url: item.body?.trim() ? `/research/${item.id}` : item.data.repo,
      text: [item.data.headline, item.data.lede, item.data.tags.join(" ")].filter(Boolean).join(" "),
    });
  }

  for (const paper of await getCollection("papers", ({ data }) => !data.draft)) {
    const p = paper.data;
    docs.push({
      type: "Paper",
      title: p.title,
      detail: [p.venue, p.note, p.year].filter(Boolean).join(" · "),
      url: p.link ?? p.arxiv ?? p.project ?? "/research#publications",
      text: [p.authors.map((a) => a.name).join(" "), p.tags.join(" ")].join(" "),
    });
  }

  for (const talk of await getCollection("talks", ({ data }) => !data.draft)) {
    const t = talk.data;
    const when = t.date.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
    docs.push({ type: "Talk", title: t.title, detail: `${t.venue} · ${when}`, url: "/research#talks", text: t.kind });
  }

  for (const project of await getCollection("projects", ({ data }) => !data.draft)) {
    docs.push({
      type: "Project",
      title: project.data.title,
      detail: project.data.blurb,
      url: project.body?.trim() ? `/projects/${project.id}` : project.data.repo,
      text: project.data.tags.join(" "),
    });
  }
  for (const demo of demos) {
    docs.push({ type: "Project", title: demo.title, detail: demo.blurb, url: demo.href, text: demo.course });
  }

  for (const photo of await getCollection("photos", ({ data }) => !data.draft)) {
    const p = photo.data;
    docs.push({
      type: "Photo",
      title: p.title,
      detail: [p.place, p.date.getUTCFullYear()].filter(Boolean).join(", "),
      url: p.masthead ? "/#photography" : `/#photo-${photo.id}`,
      text: p.alt,
    });
  }

  docs.push({ type: "Page", title: site.name, url: "/", detail: site.affiliation.join(" · "), text: site.nameZh });

  return new Response(JSON.stringify(docs), { headers: { "Content-Type": "application/json" } });
};
