/**
 * Scrape events and team/fellows data from i4replication.org
 * Run: npx tsx scripts/scrape-i4r.ts
 *
 * Outputs updated src/data/events.ts and src/data/team.ts
 */

const WP_API = "https://i4replication.org/wp-json/wp/v2";
const AJAX_URL = "https://i4replication.org/wp-admin/admin-ajax.php";

// ---------- helpers ----------

async function wpGet<T>(path: string): Promise<T> {
  const res = await fetch(`${WP_API}/${path}`);
  if (!res.ok) throw new Error(`WP API ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

// ---------- team ----------

interface WPTerm { id: number; name: string }
interface WPCoreMember {
  id: number;
  title: { rendered: string };
  "core-member-position": number[];
  institution: number[];
}

async function scrapeTeam() {
  const positions = await wpGet<WPTerm[]>("core-member-position?per_page=100");
  const inst1 = await wpGet<WPTerm[]>("institution?per_page=100&page=1");
  const inst2 = await wpGet<WPTerm[]>("institution?per_page=100&page=2");
  const allInst = [...inst1, ...inst2];

  const posMap = new Map(positions.map(p => [p.id, p.name]));
  const instMap = new Map(allInst.map(i => [i.id, i.name]));

  const members = await wpGet<WPCoreMember[]>("core-member?per_page=100");

  const leadership: { name: string; title: string; institution: string }[] = [];
  const board: { name: string; title: string; institution: string }[] = [];
  const scientists: { name: string; title: string; institution: string }[] = [];

  for (const m of members) {
    const name = m.title.rendered;
    const posId = m["core-member-position"]?.[0];
    const instName = instMap.get(m.institution?.[0]) || "Unknown";
    const posName = posMap.get(posId) || "Unknown";
    const entry = { name, title: posName, institution: instName };

    // 44=Chair, 162=Co-Chair, 45=Board, 46=Research Scientists
    if (posId === 44 || posId === 162) leadership.push(entry);
    else if (posId === 45) board.push(entry);
    else if (posId === 46) scientists.push(entry);
  }

  return { leadership, board, scientists };
}

// ---------- fellows ----------

async function scrapeFellows() {
  // Get fresh nonce
  const aboutHtml = await (await fetch("https://i4replication.org/about-us/")).text();
  const nonceMatch = aboutHtml.match(/"nonce":"([^"]+)"/);
  const nonce = nonceMatch?.[1];
  if (!nonce) throw new Error("Could not extract nonce");
  console.log(`Nonce: ${nonce}`);

  // AJAX action: contributor_filter, pagination param: page
  const fellows: { name: string; institution: string }[] = [];
  let page = 1;

  while (true) {
    console.log(`  Fetching fellows page ${page}...`);
    const body = new URLSearchParams({
      action: "contributor_filter",
      nonce,
      page: String(page),
    });

    const res = await fetch(AJAX_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const data = await res.json();

    if (!data.success || !data.html) break;

    // Parse HTML - cards have .card-title and .card-institution
    const nameMatches = [...data.html.matchAll(/<h3[^>]*class="card-title"[^>]*>\s*([\s\S]*?)\s*<\/h3>/gi)];
    const instMatches = [...data.html.matchAll(/<div[^>]*class="card-institution"[^>]*>[\s\S]*?<span[^>]*class="institution-name"[^>]*>\s*([\s\S]*?)\s*<\/span>/gi)];

    if (nameMatches.length === 0) {
      // Fallback: simpler regex
      const names = [...data.html.matchAll(/<h3[^>]*>\s*([^<]+)\s*<\/h3>/gi)];
      const insts = [...data.html.matchAll(/institution-([a-z0-9-]+)/gi)];
      for (let i = 0; i < names.length; i++) {
        fellows.push({
          name: names[i][1].trim(),
          institution: insts[i]?.[1]?.replace(/-/g, " ") || "",
        });
      }
    } else {
      for (let i = 0; i < nameMatches.length; i++) {
        fellows.push({
          name: nameMatches[i][1].trim(),
          institution: instMatches[i]?.[1]?.trim() || "",
        });
      }
    }

    if (page >= (data.max_pages || 12)) break;
    page++;
  }

  return fellows;
}

// ---------- events ----------

async function scrapeEvents() {
  const upcoming = await scrapeEventsFromUrl("https://i4replication.org/games/", "upcoming");
  console.log(`  Upcoming: ${upcoming.length}`);

  const pastEvents: typeof upcoming = [];
  let page = 1;
  while (true) {
    const url = page === 1
      ? "https://i4replication.org/games/?timing=past"
      : `https://i4replication.org/games/page/${page}/?timing=past`;
    const events = await scrapeEventsFromUrl(url, "past");
    if (events.length === 0) break;
    pastEvents.push(...events);
    console.log(`  Past page ${page}: ${events.length} events`);
    page++;
    if (page > 10) break;
  }

  return [...upcoming, ...pastEvents];
}

async function scrapeEventsFromUrl(url: string, status: "upcoming" | "past") {
  const html = await (await fetch(url)).text();
  const events: {
    id: string; title: string; date: string; location: string;
    organizers: string; deadline?: string; registrationUrl?: string;
    status: "upcoming" | "past"; description: string;
  }[] = [];

  // Match game items
  const items = [...html.matchAll(/<article[^>]*class="[^"]*game-item[^"]*"[^>]*>([\s\S]*?)<\/article>/gi)];

  for (const item of items) {
    const block = item[1];
    const title = block.match(/<h\d[^>]*class="game-title"[^>]*>\s*([\s\S]*?)\s*<\/h\d>/i)?.[1]?.trim() || "";
    const location = block.match(/class="game-location"[^>]*>\s*([\s\S]*?)\s*<\/(?:span|div|p)>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
    const organizer = block.match(/class="game-organizer-simple"[^>]*>\s*([\s\S]*?)\s*<\/(?:span|div|p)>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
    const dateBlock = block.match(/class="game-date-block"[^>]*>([\s\S]*?)<\/div>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "";

    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").substring(0, 60);

    events.push({
      id,
      title,
      date: dateBlock,
      location,
      organizers: organizer,
      status,
      description: "",
    });
  }

  return events;
}

// ---------- main ----------

async function main() {
  console.log("=== Scraping I4R data ===\n");

  console.log("--- Team ---");
  const team = await scrapeTeam();
  console.log(`Leadership: ${team.leadership.length}, Board: ${team.board.length}, Scientists: ${team.scientists.length}`);

  console.log("\n--- Fellows ---");
  const fellows = await scrapeFellows();
  console.log(`Fellows: ${fellows.length}`);

  console.log("\n--- Events ---");
  const events = await scrapeEvents();
  console.log(`Total events: ${events.length}`);

  // Write files
  const fs = await import("fs");
  const path = await import("path");
  const dataDir = path.join(import.meta.dirname, "../src/data");

  const eventsTs = `import { GameEvent } from "@/types"\n\nexport const events: GameEvent[] = ${JSON.stringify(events, null, 2)}\n`;
  const teamTs = `import { TeamMember, Fellow } from "@/types"\n\nexport const leadership: TeamMember[] = ${JSON.stringify(team.leadership, null, 2)}\n\nexport const board: TeamMember[] = ${JSON.stringify(team.board, null, 2)}\n\nexport const scientists: TeamMember[] = ${JSON.stringify(team.scientists, null, 2)}\n\n// ${fellows.length} Fellows\nexport const fellows: Fellow[] = ${JSON.stringify(fellows, null, 2)}\n`;

  fs.writeFileSync(path.join(dataDir, "events.ts"), eventsTs);
  fs.writeFileSync(path.join(dataDir, "team.ts"), teamTs);

  console.log("\n=== Done! Written to src/data/ ===");
}

main().catch(console.error);
