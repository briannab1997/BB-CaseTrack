let state = null;
let selectedCaseId = null;

const searchInput = document.getElementById("case-search");
const priorityFilter = document.getElementById("priority-filter");
const ownerFilter = document.getElementById("owner-filter");
const apiSelect = document.getElementById("api-select");
const drawer = document.getElementById("case-drawer");
const caseDetail = document.getElementById("case-detail");
const toast = document.getElementById("toast");
const dialog = document.getElementById("case-dialog");
const caseForm = document.getElementById("case-form");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function slug(value) {
  return value.toLowerCase().replaceAll(" ", "-");
}

function ownerFor(caseItem) {
  return CaseTrackService.getOwner(caseItem, state.owners);
}

function filteredCases() {
  const query = searchInput.value.trim().toLowerCase();
  const priority = priorityFilter.value;
  const ownerId = ownerFilter.value;

  return state.cases.filter(caseItem => {
    const owner = ownerFor(caseItem);
    const haystack = `${caseItem.id} ${caseItem.customer} ${caseItem.company} ${caseItem.topic} ${caseItem.notes} ${owner.name}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesPriority = priority === "All" || caseItem.priority === priority;
    const matchesOwner = ownerId === "All" || caseItem.ownerId === ownerId;
    return matchesQuery && matchesPriority && matchesOwner;
  });
}

function renderMetrics() {
  const summary = CaseTrackService.buildSummary(state);
  document.getElementById("hero-open-count").textContent = summary.active;
  document.getElementById("metrics").innerHTML = [
    ["Active Cases", summary.active, "Open work in the queue"],
    ["Urgent", summary.urgent, "Needs attention first"],
    ["Waiting", summary.waiting, "Customer follow-up pending"],
    ["Avg SLA", `${summary.avgSlaHours}h`, "Target response window"]
  ].map(([label, value, note]) => `
    <article class="metric-card">
      <span>${label}</span>
      <strong>${value}</strong>
      <p>${note}</p>
    </article>
  `).join("");
}

function renderOwnerOptions() {
  ownerFilter.innerHTML = `<option value="All">All Owners</option>${state.owners.map(owner => `
    <option value="${owner.id}">${owner.name}</option>
  `).join("")}`;
}

function caseCard(caseItem) {
  const owner = ownerFor(caseItem);
  return `
    <article class="case-card priority-${caseItem.priority.toLowerCase()}" data-case-id="${caseItem.id}">
      <div class="card-topline">
        <span>${caseItem.id}</span>
        <strong>${caseItem.priority}</strong>
      </div>
      <h4>${caseItem.topic}</h4>
      <p>${caseItem.customer} · ${caseItem.company}</p>
      <div class="card-tags">
        <span>${caseItem.mood}</span>
        <span>${caseItem.channel}</span>
      </div>
      <div class="card-footer">
        <span class="avatar" style="--owner-color: ${owner.color}">${owner.name[0]}</span>
        <span>${owner.name}</span>
        <span>${caseItem.dueAt}</span>
      </div>
    </article>
  `;
}

function renderBoard() {
  const cases = filteredCases();
  CaseTrackService.STATUS_ORDER.forEach(status => {
    const laneId = slug(status);
    const laneCases = cases.filter(caseItem => caseItem.status === status);
    document.getElementById(`count-${laneId}`).textContent = laneCases.length;
    document.getElementById(`lane-${laneId}`).innerHTML = laneCases.length
      ? laneCases.map(caseCard).join("")
      : `<p class="empty-lane">No matching cases.</p>`;
  });
}

function renderWorkload() {
  const maxLoad = Math.max(...state.owners.map(owner => state.cases.filter(caseItem => caseItem.ownerId === owner.id && caseItem.status !== "Closed").length), 1);
  document.getElementById("workload-list").innerHTML = state.owners.map(owner => {
    const active = state.cases.filter(caseItem => caseItem.ownerId === owner.id && caseItem.status !== "Closed").length;
    const width = Math.max(12, Math.round((active / maxLoad) * 100));
    return `
      <div class="workload-item">
        <div>
          <strong>${owner.name}</strong>
          <span>${owner.role}</span>
        </div>
        <div class="load-bar" aria-label="${active} active cases">
          <span style="width: ${width}%; background: ${owner.color}"></span>
        </div>
        <em>${active}</em>
      </div>
    `;
  }).join("");
}

async function renderApiOutput() {
  const endpoint = apiSelect.value;
  const endpointMap = {
    summary: CaseTrackService.getSummary,
    cases: CaseTrackService.getCases,
    owners: CaseTrackService.getOwners,
    activities: CaseTrackService.getActivities
  };
  const data = await endpointMap[endpoint]();
  document.getElementById("api-output").textContent = JSON.stringify({
    ok: true,
    endpoint: `/api/${endpoint}`,
    data
  }, null, 2);
}

function renderDetail() {
  if (!selectedCaseId) return;
  const caseItem = state.cases.find(item => item.id === selectedCaseId);
  if (!caseItem) return;
  const owner = ownerFor(caseItem);
  const activities = state.activities.filter(item => item.caseId === caseItem.id);

  caseDetail.innerHTML = `
    <p class="eyebrow">${caseItem.id}</p>
    <h3>${caseItem.topic}</h3>
    <p class="detail-customer">${caseItem.customer} · ${caseItem.company}</p>
    <div class="detail-tags">
      <span class="priority-pill ${caseItem.priority.toLowerCase()}">${caseItem.priority}</span>
      <span>${caseItem.status}</span>
      <span>${caseItem.mood}</span>
    </div>
    <section>
      <h4>Case Notes</h4>
      <p>${caseItem.notes}</p>
    </section>
    <section class="detail-grid">
      <div><span>Owner</span><strong>${owner.name}</strong></div>
      <div><span>Channel</span><strong>${caseItem.channel}</strong></div>
      <div><span>Created</span><strong>${caseItem.createdAt}</strong></div>
      <div><span>SLA</span><strong>${caseItem.dueAt}</strong></div>
    </section>
    <section>
      <h4>Move Case</h4>
      <div class="status-actions">
        ${CaseTrackService.STATUS_ORDER.map(status => `
          <button class="status-btn" data-status="${status}" ${status === caseItem.status ? "disabled" : ""}>${status}</button>
        `).join("")}
      </div>
    </section>
    <section>
      <h4>Activity</h4>
      <div class="activity-list">
        ${activities.length ? activities.map(activity => `
          <article>
            <p>${activity.body}</p>
            <span>${activity.at}</span>
          </article>
        `).join("") : "<p>No activity yet.</p>"}
      </div>
    </section>
  `;
}

async function render() {
  renderMetrics();
  renderBoard();
  renderWorkload();
  renderDetail();
  await renderApiOutput();
}

async function refreshState() {
  state = await CaseTrackService.getState();
  renderOwnerOptions();
  await render();
}

function openDrawer(caseId) {
  selectedCaseId = caseId;
  renderDetail();
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

async function createCase(event) {
  event.preventDefault();
  await CaseTrackService.createCase({
    customer: document.getElementById("new-customer").value.trim(),
    topic: document.getElementById("new-topic").value.trim(),
    priority: document.getElementById("new-priority").value,
    notes: document.getElementById("new-notes").value.trim()
  });
  caseForm.reset();
  dialog.close();
  state = await CaseTrackService.getState();
  await render();
  showToast("Case created");
}

async function updateStatus(event) {
  const button = event.target.closest("button[data-status]");
  if (!button || button.disabled || !selectedCaseId) return;
  await CaseTrackService.updateCaseStatus(selectedCaseId, button.dataset.status);
  state = await CaseTrackService.getState();
  await render();
  showToast(`Case moved to ${button.dataset.status}`);
}

document.querySelector(".board").addEventListener("click", event => {
  const card = event.target.closest(".case-card");
  if (card) openDrawer(card.dataset.caseId);
});

caseDetail.addEventListener("click", updateStatus);
document.getElementById("close-drawer").addEventListener("click", closeDrawer);
document.getElementById("open-new-case").addEventListener("click", () => dialog.showModal());
document.getElementById("reset-demo").addEventListener("click", async () => {
  state = await CaseTrackService.reset();
  await render();
  showToast("Demo data reset");
});
caseForm.addEventListener("submit", createCase);
searchInput.addEventListener("input", renderBoard);
priorityFilter.addEventListener("change", renderBoard);
ownerFilter.addEventListener("change", renderBoard);
apiSelect.addEventListener("change", renderApiOutput);

refreshState();
