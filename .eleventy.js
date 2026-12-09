const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

function asYmd(value) {
  if (!value) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, "0");
    const d = String(value.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

function todayYmd() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function upcomingEvents(events) {
  const today = todayYmd();
  return (events || [])
    .filter((event) => asYmd(event.date) >= today)
    .sort((a, b) => asYmd(a.date).localeCompare(asYmd(b.date)));
}

function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) return trimmed.slice(1, -1);
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

// Drag-and-drop deploys upload _site only, so they never see the repo-root
// netlify.toml. Write the same redirects and headers into the publish folder.
function readNetlifyRouting(toml) {
  const redirects = [];
  const headers = [];
  let section = null;
  let current = null;

  for (const rawLine of toml.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (line === "[[redirects]]") {
      section = "redirect";
      current = {};
      redirects.push(current);
      continue;
    }
    if (line === "[[headers]]") {
      section = "header";
      current = { values: {} };
      headers.push(current);
      continue;
    }
    if (line === "[headers.values]") {
      section = "header-values";
      continue;
    }
    if (line.startsWith("[")) {
      section = null;
      current = null;
      continue;
    }
    const match = line.match(/^([\w-]+)\s*=\s*(.+)$/);
    if (!match || !current) continue;
    const value = unquote(match[2]);
    if (section === "redirect") current[match[1]] = value;
    else if (section === "header" && match[1] === "for") current.for = value;
    else if (section === "header-values") current.values[match[1]] = value;
  }

  return { redirects, headers };
}

function routingFiles(toml) {
  const { redirects, headers } = readNetlifyRouting(toml);
  const redirectLines = redirects.map((rule) => {
    const status = `${rule.status || 301}${rule.force ? "!" : ""}`;
    return `${rule.from}  ${rule.to}  ${status}`;
  });
  const headerLines = [];
  headers.forEach((block) => {
    headerLines.push(block.for);
    Object.entries(block.values).forEach(([key, value]) => {
      headerLines.push(`  ${key}: ${value}`);
    });
    headerLines.push("");
  });
  return {
    redirects: `${redirectLines.join("\n")}\n`,
    headers: `${headerLines.join("\n")}`,
  };
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

  eleventyConfig.on("eleventy.after", ({ dir }) => {
    const tomlPath = path.join(__dirname, "netlify.toml");
    const files = routingFiles(fs.readFileSync(tomlPath, "utf8"));
    fs.writeFileSync(path.join(dir.output, "_redirects"), files.redirects);
    fs.writeFileSync(path.join(dir.output, "_headers"), files.headers);
  });

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  eleventyConfig.addFilter("ymd", asYmd);

  eleventyConfig.addFilter("prettyDate", (value) => {
    const ymd = asYmd(value);
    if (!ymd) return "";
    const [year, month, day] = ymd.split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(Date.UTC(year, month - 1, day)));
  });

  eleventyConfig.addFilter("upcoming", upcomingEvents);

  eleventyConfig.addFilter("eventsJsonLd", (events, siteUrl) => {
    const list = upcomingEvents(events);
    if (!list.length) return "";
    const graph = list.map((event) => {
      const path = event.url || "/events/";
      const url = path.startsWith("http") ? path : siteUrl + path;
      const node = {
        "@type": event.kind === "class" ? "EducationEvent" : "Event",
        name: event.title,
        startDate: asYmd(event.date),
        eventStatus: "https://schema.org/EventScheduled",
        description: event.summary,
        url,
        organizer: {
          "@type": "Organization",
          name: "Blue Ridge Comedy",
          url: siteUrl,
        },
      };
      if (event.time) node.startDate = `${asYmd(event.date)}T${event.time}`;
      if (event.venue) {
        node.location = {
          "@type": "Place",
          name: event.venue,
        };
        if (event.city) node.location.address = event.city;
      }
      if (event.price) {
        node.offers = {
          "@type": "Offer",
          price: String(event.price),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: event.offerUrl || url,
        };
      }
      return node;
    });
    return JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    });
  });

  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));

  eleventyConfig.addFilter("paragraphs", (text) => {
    if (!text) return "";
    const escape = (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    return String(text)
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => `<p>${escape(part)}</p>`)
      .join("");
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"],
  };
};
