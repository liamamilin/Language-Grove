(() => {
  const content = document.querySelector("#knowledge-content");
  const toc = document.querySelector("#knowledge-toc");
  const sidebar = document.querySelector("#knowledge-sidebar");
  if (!content || !toc || !sidebar) return;

  const sourcePath = "./KNOWLEDGE_REVIEW_GUIDE.md";
  const slugCounts = new Map();
  const slugify = value => {
    const base = String(value).toLowerCase().normalize("NFKC")
      .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    const count = (slugCounts.get(base) || 0) + 1;
    slugCounts.set(base, count);
    return count === 1 ? base : base + "-" + count;
  };

  function buildTableScrollers() {
    content.querySelectorAll("table").forEach(table => {
      const wrapper = document.createElement("div");
      wrapper.className = "knowledge-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function buildDirectory() {
    const headings = [...content.querySelectorAll("h1, h2")];
    const entries = headings.filter((heading, index) => index > 1);
    toc.replaceChildren();
    const list = document.createElement("ul");
    list.className = "knowledge-toc";
    entries.forEach(heading => {
      heading.id = slugify(heading.textContent);
      heading.tabIndex = -1;
      const item = document.createElement("li");
      item.className = "toc-" + heading.tagName.toLowerCase();
      const link = document.createElement("a");
      link.href = "#" + heading.id;
      link.textContent = heading.textContent;
      item.appendChild(link);
      list.appendChild(item);
    });
    toc.appendChild(list);
    const desktop = window.matchMedia("(min-width: 901px)").matches;
    sidebar.open = desktop;
    toc.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (link && !desktop) sidebar.open = false;
    });
  }

  function setActiveDirectoryLink() {
    const links = [...toc.querySelectorAll("a")];
    const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean);
    if (!headings.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top)[0];
      if (!visible) return;
      links.forEach(link => {
        const active = link.hash === "#" + visible.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-12% 0px -78% 0px", threshold: 0 });
    headings.forEach(heading => observer.observe(heading));
  }

  async function loadGuide() {
    try {
      if (typeof window.markdownit !== "function") throw new Error("Markdown renderer unavailable");
      const response = await fetch(sourcePath, { cache: "no-cache" });
      if (!response.ok) throw new Error("Guide request failed: " + response.status);
      const markdown = await response.text();
      const md = window.markdownit({ html: false, linkify: true, typographer: false });
      const defaultLinkOpen = md.renderer.rules.link_open || ((tokens, index, options, env, self) => self.renderToken(tokens, index, options));
      md.renderer.rules.link_open = (tokens, index, options, env, self) => {
        const token = tokens[index];
        const href = token.attrGet("href") || "";
        if (/^https?:\/\//i.test(href)) {
          token.attrSet("target", "_blank");
          token.attrSet("rel", "noopener noreferrer");
        }
        return defaultLinkOpen(tokens, index, options, env, self);
      };
      content.innerHTML = md.render(markdown);
      buildTableScrollers();
      buildDirectory();
      setActiveDirectoryLink();
      content.setAttribute("aria-busy", "false");
      document.title = "知识总汇 — Language Grove";
    } catch (error) {
      content.innerHTML = '<div class="knowledge-error"><strong>知识总汇暂时无法加载。</strong><p>请检查网络连接后刷新页面，或直接打开原始 Markdown 文档。</p><a href="' + sourcePath + '">打开知识总汇原文 ↗</a></div>';
      toc.replaceChildren();
      content.setAttribute("aria-busy", "false");
    }
  }

  loadGuide();
})();