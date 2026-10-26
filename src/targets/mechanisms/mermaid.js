/* Browser mechanics for the Incan-owned, source-preserving Mermaid plan. */
(function () {
  "use strict";
  if (globalThis.__pallayMermaidMechanism) {
    globalThis.__pallayMermaidMechanism.refresh();
    return;
  }
  const plans = new WeakSet();
  const bindings = new Map();
  const loaders = new Map();
  let queue = Promise.resolve();
  const normalized = value => value.replace(/\r\n?/g, "\n");

  function present(binding) {
    const view = binding.plan.configuration.states[binding.state];
    binding.node.dataset.renderState = binding.state;
    binding.source.open = view.sourceOpen;
    binding.preview.hidden = !view.preview;
    binding.retry.hidden = !view.retry;
    binding.status.textContent = view.label;
  }

  function transition(binding, event) {
    const next = binding.plan.configuration.transitions[binding.state]?.[event];
    if (!next) return false;
    binding.state = next;
    present(binding);
    return true;
  }

  function load(plan) {
    const key = plan.runtime + "\n" + plan.integrity;
    if (!loaders.has(key)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = plan.runtime;
        script.integrity = plan.integrity;
        script.crossOrigin = "anonymous";
        script.onload = () => {
          if (globalThis.mermaid?.initialize && globalThis.mermaid?.run) resolve(globalThis.mermaid);
          else reject(new Error("Renderer API unavailable"));
        };
        script.onerror = () => reject(new Error("Renderer load failed"));
        document.head.append(script);
      });
      loaders.set(key, promise);
      promise.catch(() => loaders.delete(key));
    }
    return loaders.get(key);
  }

  function exactLinks(svg, records) {
    const anchors = [...svg.querySelectorAll("a")];
    if (anchors.length !== records.length) return false;
    const admitted = new Map();
    for (const record of records) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(record.node) || admitted.has(record.node)) return false;
      admitted.set(record.node, record);
    }
    const seen = new Set();
    for (const anchor of anchors) {
      // The pinned renderer wraps exactly one flowchart node. Bind the complete
      // ID prefix and numeric suffix, never a substring of an authored node ID.
      if (anchor.children.length !== 1) return false;
      const node = anchor.firstElementChild;
      if (node.localName !== "g" || !node.classList.contains("node")) return false;
      const matches = records.filter(record => {
        const prefix = svg.id + "-flowchart-" + record.node + "-";
        return node.id.startsWith(prefix) && /^[0-9]+$/.test(node.id.slice(prefix.length));
      });
      if (matches.length !== 1 || seen.has(matches[0].node)) return false;
      const record = matches[0];
      if ([...svg.querySelectorAll("[id]")].filter(item => item.id === node.id).length !== 1) return false;
      const hrefs = [...anchor.attributes].filter(attr => /^(?:xlink:)?href$/i.test(attr.name));
      if (!hrefs.length || hrefs.some(attr => attr.value !== record.href)) return false;
      for (const attr of anchor.attributes) {
        if (!["href", "xlink:href", "transform", "data-look", "class", "aria-label", "role"].includes(attr.name)) return false;
      }
      seen.add(record.node);
    }
    return seen.size === admitted.size;
  }

  function safeSvg(svg, policy, links) {
    if (!svg || !svg.getAttribute("viewBox")) return false;
    if (!exactLinks(svg, links)) return false;
    const forbidden = new Set(policy.forbiddenTags.map(tag => tag.toLowerCase()));
    function safeStyle(value) {
      if (/@import|expression\s*\(|javascript\s*:/i.test(value)) return false;
      for (const match of value.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/gi)) {
        if (policy.fragmentUrlsOnly && !match[1].startsWith("#")) return false;
      }
      return true;
    }
    for (const element of [svg, ...svg.querySelectorAll("*")]) {
      if (forbidden.has(element.localName.toLowerCase())) return false;
      if (element.localName === "style" && !safeStyle(element.textContent)) return false;
      for (const attribute of element.attributes) {
        if (/^on/i.test(attribute.name) || !safeStyle(attribute.value)) return false;
        if (/^(?:xlink:)?href$/i.test(attribute.name) && policy.fragmentUrlsOnly && element.localName !== "a" && !attribute.value.startsWith("#")) return false;
      }
    }
    return true;
  }

  function controls(binding, svg) {
    const config = binding.plan.configuration;
    const toolbar = document.createElement("div");
    toolbar.className = "pallay-diagram-controls";
    toolbar.setAttribute("role", "group");
    toolbar.setAttribute("aria-label", config.labels.group);
    const level = document.createElement("output");
    level.setAttribute("aria-live", "polite");
    let position = config.zoom.indexOf(100);
    const buttons = [];
    function apply() {
      const percent = config.zoom[position];
      svg.style.width = percent + "%";
      svg.style.maxWidth = "none";
      svg.style.height = "auto";
      level.textContent = percent + "%";
      buttons[0].disabled = position === 0;
      buttons[1].disabled = position === config.zoom.length - 1;
    }
    for (const operation of ["out", "in", "fit"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = config.labels[operation];
      button.addEventListener("click", () => {
        if (operation === "fit") position = config.zoom.indexOf(100);
        else position = Math.max(0, Math.min(config.zoom.length - 1, position + (operation === "in" ? 1 : -1)));
        apply();
      });
      buttons.push(button);
      toolbar.append(button);
    }
    toolbar.append(level);
    binding.preview.append(toolbar, svg);
    apply();
  }

  async function render(binding) {
    if (!binding.node.isConnected || binding.state !== binding.record.state || binding.node.closest("details:not([open])")) return;
    let runtime;
    try { runtime = await load(binding.plan); }
    catch (_) { transition(binding, "load-failure"); return; }
    if (!binding.node.isConnected || binding.node.closest("details:not([open])")) return;
    // Mermaid can mutate this disposable host. The original source is never passed to it.
    const pending = document.createElement("div");
    pending.className = "pallay-diagram-pending";
    pending.textContent = binding.record.expanded;
    binding.node.append(pending);
    binding.active = true;
    binding.policyFailure = false;
    try {
      runtime.initialize(binding.plan.configuration.mermaid);
      await runtime.run({ nodes: [pending], suppressErrors: false });
      await new Promise(resolve => setTimeout(resolve, 0));
      if (!binding.node.isConnected) return;
      const svg = pending.querySelector("svg");
      if (binding.policyFailure || !safeSvg(svg, binding.plan.configuration.svg, binding.record.links || [])) {
        transition(binding, "policy-failure");
        return;
      }
      binding.preview.replaceChildren();
      controls(binding, svg);
      transition(binding, "success");
    } catch (_) {
      transition(binding, binding.policyFailure ? "policy-failure" : "render-failure");
    } finally {
      binding.active = false;
      pending.remove();
    }
  }

  function schedule(binding) {
    if (binding.queued || !binding.node.isConnected || binding.node.closest("details:not([open])")) return;
    binding.queued = true;
    queue = queue.then(() => render(binding)).catch(() => transition(binding, "render-failure")).finally(() => { binding.queued = false; });
  }

  function register(plan) {
    if (plan.schema !== "pallay.mermaid-page.v1" || plan.configuration.schema !== "pallay.mermaid-browser.v1") return;
    const runtime = new URL(plan.runtime, document.baseURI);
    if (runtime.origin !== location.origin || !plan.integrity.startsWith("sha256-")) return;
    for (const record of plan.diagrams) {
      const matches = [...document.querySelectorAll("[data-pallay-diagram]")].filter(node => node.dataset.pallayDiagram === record.id);
      if (matches.length !== 1 || bindings.has(matches[0])) continue;
      const node = matches[0];
      const source = node.querySelector(":scope > .pallay-diagram-source");
      const code = source?.querySelector("pre > code");
      if (!code || code.textContent !== normalized(record.expanded)) continue;
      const binding = { plan, record, node, source, state: record.state,
        preview: node.querySelector(":scope > .pallay-diagram-preview"),
        retry: node.querySelector(":scope > .pallay-diagram-retry"),
        status: node.querySelector(":scope > .pallay-diagram-status") };
      if (!binding.preview || !binding.retry || !binding.status) continue;
      binding.retry.addEventListener("click", () => { if (transition(binding, "retry")) schedule(binding); });
      bindings.set(node, binding);
      present(binding);
    }
  }

  function refresh() {
    for (const script of document.querySelectorAll('script[type="application/json"][data-pallay-diagram-plan]')) {
      if (plans.has(script)) continue;
      try { register(JSON.parse(script.textContent)); plans.add(script); } catch (_) { /* Source stays readable. */ }
    }
    for (const [node, binding] of bindings) {
      if (!node.isConnected) bindings.delete(node);
      else schedule(binding);
    }
  }

  document.addEventListener("securitypolicyviolation", event => {
    if (!event.effectiveDirective.startsWith("style-src")) return;
    for (const binding of bindings.values()) {
      if (binding.active) binding.policyFailure = true;
      else if (binding.node.isConnected) transition(binding, "policy-failure");
    }
  });
  document.addEventListener("toggle", refresh, true);
  document.addEventListener("pallay:fragment", refresh);
  if (globalThis.document$?.subscribe) globalThis.document$.subscribe(refresh);
  globalThis.__pallayMermaidMechanism = { refresh };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh, { once: true });
  else refresh();
})();
