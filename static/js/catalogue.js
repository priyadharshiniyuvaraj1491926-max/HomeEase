(() => {
  const grid = document.getElementById("service-grid");
  if (!grid) return;

  const status = document.getElementById("catalogue-status");
  const count = document.getElementById("result-count");
  const controls = {
    search: document.getElementById("search"),
    category: document.getElementById("category"),
    min: document.getElementById("min-price"),
    max: document.getElementById("max-price"),
    sort: document.getElementById("sort"),
  };
  let debounceTimer;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  async function loadCategories() {
    const response = await fetch("/services/api/categories");
    if (!response.ok) throw new Error("Could not load categories.");
    const payload = await response.json();
    payload.categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category.slug;
      option.textContent = `${category.name} (${category.service_count})`;
      controls.category.appendChild(option);
    });
  }

  function queryString() {
    const params = new URLSearchParams();
    if (controls.search.value.trim()) params.set("q", controls.search.value.trim());
    if (controls.category.value) params.set("category", controls.category.value);
    if (controls.min.value) params.set("min_price", controls.min.value);
    if (controls.max.value) params.set("max_price", controls.max.value);
    if (controls.sort.value) params.set("sort", controls.sort.value);
    return params.toString();
  }

  function renderServices(services) {
    grid.replaceChildren();
    services.forEach((service) => {
      const card = document.createElement("article");
      card.className = "service-card";
      const image = service.image_url
        ? `<img src="${escapeHtml(service.image_url)}" alt="${escapeHtml(service.name)}">`
        : `<div class="image-placeholder" aria-hidden="true">HomeEase</div>`;
      card.innerHTML = `${image}
        <div class="card-content">
          <p class="eyebrow">${escapeHtml(service.category_name)}</p>
          <h2>${escapeHtml(service.name)}</h2>
          <p>${escapeHtml(service.short_description || "View service details.")}</p>
          <div class="card-meta"><strong>₹${Number(service.price).toFixed(2)}</strong><span>${Number(service.duration_minutes)} min</span></div>
          <a class="button" href="/services/${encodeURIComponent(service.slug)}">View details</a>
        </div>`;
      grid.appendChild(card);
    });
  }

  async function loadServices() {
    status.hidden = false;
    status.textContent = "Loading services...";
    grid.replaceChildren();
    count.textContent = "";
    try {
      const response = await fetch(`/services/api?${queryString()}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to load services.");
      renderServices(payload.services);
      count.textContent = `${payload.count} service(s) found`;
      status.hidden = payload.services.length > 0;
      if (payload.services.length === 0) status.textContent = "No services match your search. Try changing the filters.";
    } catch (error) {
      status.hidden = false;
      status.textContent = `${error.message} Please try again.`;
    }
  }

  function scheduleLoad() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadServices, 250);
  }

  Object.values(controls).forEach((control) => {
    control.addEventListener(control === controls.search ? "input" : "change", scheduleLoad);
  });
  document.getElementById("reset-filters").addEventListener("click", () => {
    controls.search.value = "";
    controls.category.value = "";
    controls.min.value = "";
    controls.max.value = "";
    controls.sort.value = "name";
    loadServices();
  });

  loadCategories()
    .then(loadServices)
    .catch((error) => {
      status.hidden = false;
      status.textContent = `${error.message} Please refresh the page.`;
    });
})();
