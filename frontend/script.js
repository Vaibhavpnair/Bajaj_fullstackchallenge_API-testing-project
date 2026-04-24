const apiBaseUrlInput = document.getElementById("apiBaseUrl");
const nodeInput = document.getElementById("nodeInput");
const submitBtn = document.getElementById("submitBtn");
const statusText = document.getElementById("status");
const resultsSection = document.getElementById("results");

const STORAGE_KEY = "bfhl_api_base_url";

const seededExample = [
  "A->B", "A->C", "B->D", "C->E", "E->F",
  "X->Y", "Y->Z", "Z->X",
  "P->Q", "Q->R",
  "G->H", "G->H", "G->I",
  "hello", "1->2", "A->"
].join("\n");

nodeInput.value = seededExample;

const storedBase = localStorage.getItem(STORAGE_KEY);
if (storedBase) {
  apiBaseUrlInput.value = storedBase;
}

function parseNodeInput(raw) {
  return raw
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function buildTreeHtml(treeNode) {
  const root = Object.keys(treeNode)[0];
  const children = treeNode[root];

  return `<ul><li><strong>${root}</strong>${buildChildrenHtml(children)}</li></ul>`;
}

function buildChildrenHtml(childrenMap) {
  const childKeys = Object.keys(childrenMap || {});
  if (childKeys.length === 0) {
    return "";
  }

  const childrenItems = childKeys
    .map((child) => `<li><strong>${child}</strong>${buildChildrenHtml(childrenMap[child])}</li>`)
    .join("");

  return `<ul>${childrenItems}</ul>`;
}

function renderResults(payload) {
  const hierarchyCards = payload.hierarchies
    .map((item) => {
      const tags = item.has_cycle
        ? '<span class="badge danger">Cycle detected</span>'
        : `<span class="badge warn">Depth ${item.depth}</span>`;

      const treeBody = item.has_cycle
        ? "<p>Tree omitted due to cycle in this group.</p>"
        : `<div class="tree">${buildTreeHtml(item.tree)}</div>`;

      return `
        <article class="result-card">
          <h3>Root: ${item.root}</h3>
          <p>${tags}</p>
          ${treeBody}
        </article>
      `;
    })
    .join("");

  const invalidItems = payload.invalid_entries.length
    ? payload.invalid_entries.map((item) => `<li>${item}</li>`).join("")
    : "<li>None</li>";

  const duplicateItems = payload.duplicate_edges.length
    ? payload.duplicate_edges.map((item) => `<li>${item}</li>`).join("")
    : "<li>None</li>";

  resultsSection.innerHTML = `
    <section class="result-card">
      <h2>Identity</h2>
      <div class="grid">
        <p><strong>User ID:</strong> ${payload.user_id}</p>
        <p><strong>Email:</strong> ${payload.email_id}</p>
        <p><strong>Roll:</strong> ${payload.college_roll_number}</p>
      </div>
    </section>

    <section class="result-card">
      <h2>Summary</h2>
      <div class="grid">
        <p><strong>Total Trees:</strong> ${payload.summary.total_trees}</p>
        <p><strong>Total Cycles:</strong> ${payload.summary.total_cycles}</p>
        <p><strong>Largest Tree Root:</strong> ${payload.summary.largest_tree_root || "-"}</p>
      </div>
    </section>

    <section class="result-card">
      <h2>Validation Buckets</h2>
      <div class="grid">
        <div>
          <h3>Invalid Entries</h3>
          <ul>${invalidItems}</ul>
        </div>
        <div>
          <h3>Duplicate Edges</h3>
          <ul>${duplicateItems}</ul>
        </div>
      </div>
    </section>

    <section>
      <h2>Hierarchies</h2>
      <div class="grid">${hierarchyCards}</div>
    </section>
  `;
}

async function submitPayload() {
  const baseUrl = apiBaseUrlInput.value.trim().replace(/\/+$/, "");
  const entries = parseNodeInput(nodeInput.value);

  if (!baseUrl) {
    statusText.textContent = "Please enter your backend base URL.";
    statusText.style.color = "#b42318";
    return;
  }

  localStorage.setItem(STORAGE_KEY, baseUrl);

  const payload = { data: entries };
  const endpoint = `${baseUrl}/bfhl`;

  submitBtn.disabled = true;
  statusText.textContent = "Calling API...";
  statusText.style.color = "#0f766e";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const fallbackText = `Request failed with status ${response.status}.`;
      let reason = fallbackText;

      try {
        const errorData = await response.json();
        reason = errorData.error || fallbackText;
      } catch {
        reason = fallbackText;
      }

      throw new Error(reason);
    }

    const data = await response.json();
    renderResults(data);

    statusText.textContent = "Success. Response rendered below.";
    statusText.style.color = "#0f766e";
  } catch (error) {
    statusText.textContent = `API call failed: ${error.message}`;
    statusText.style.color = "#b42318";
  } finally {
    submitBtn.disabled = false;
  }
}

submitBtn.addEventListener("click", submitPayload);
