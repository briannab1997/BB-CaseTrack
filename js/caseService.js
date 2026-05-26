(function (global) {
  const STORAGE_KEY = "casetrack-data-v1";
  const STATUS_ORDER = ["New", "In Progress", "Waiting on Customer", "Closed"];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function delay(value, ms = 80) {
    return new Promise(resolve => setTimeout(() => resolve(clone(value)), ms));
  }

  function loadState() {
    const saved = global.localStorage?.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : clone(global.CASETRACK_SEED);
  }

  function saveState(state) {
    global.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function nextCaseId(cases) {
    const maxId = cases.reduce((max, item) => {
      const numeric = Number(item.id.replace("CASE-", ""));
      return Number.isNaN(numeric) ? max : Math.max(max, numeric);
    }, 2048);
    return `CASE-${maxId + 1}`;
  }

  function getOwner(caseItem, owners) {
    return owners.find(owner => owner.id === caseItem.ownerId);
  }

  function buildSummary(state) {
    const activeCases = state.cases.filter(item => item.status !== "Closed");
    const urgentCases = state.cases.filter(item => item.priority === "Urgent" && item.status !== "Closed");
    const waitingCases = state.cases.filter(item => item.status === "Waiting on Customer");
    const closedCases = state.cases.filter(item => item.status === "Closed");

    return {
      active: activeCases.length,
      urgent: urgentCases.length,
      waiting: waitingCases.length,
      closed: closedCases.length,
      avgSlaHours: Math.round(activeCases.reduce((total, item) => total + item.slaHours, 0) / Math.max(activeCases.length, 1))
    };
  }

  function ownerLoad(state) {
    return state.owners.map(owner => ({
      ...owner,
      activeCases: state.cases.filter(item => item.ownerId === owner.id && item.status !== "Closed").length,
      urgentCases: state.cases.filter(item => item.ownerId === owner.id && item.priority === "Urgent" && item.status !== "Closed").length
    }));
  }

  async function getState() {
    return delay(loadState());
  }

  async function getCases() {
    return delay(loadState().cases);
  }

  async function getOwners() {
    return delay(loadState().owners);
  }

  async function getActivities() {
    return delay(loadState().activities);
  }

  async function getSummary() {
    return delay(buildSummary(loadState()));
  }

  async function getOwnerLoad() {
    return delay(ownerLoad(loadState()));
  }

  async function createCase(payload) {
    const state = loadState();
    const owner = state.owners.find(item => item.name === "Brianna") || state.owners[0];
    const newCase = {
      id: nextCaseId(state.cases),
      customer: payload.customer,
      company: "New Customer Account",
      topic: payload.topic,
      priority: payload.priority,
      status: "New",
      ownerId: owner.id,
      mood: payload.priority === "Urgent" ? "Frustrated" : "Concerned",
      channel: "Web",
      createdAt: "2026-05-25 10:15",
      dueAt: payload.priority === "Urgent" ? "Today 1:00 PM" : "Tomorrow 10:00 AM",
      slaHours: payload.priority === "Urgent" ? 3 : payload.priority === "High" ? 8 : 24,
      notes: payload.notes
    };

    state.cases.unshift(newCase);
    state.activities.unshift({
      id: `ACT-${state.activities.length + 1}`,
      caseId: newCase.id,
      body: "Case created and assigned for triage.",
      at: newCase.createdAt
    });
    saveState(state);
    return delay(newCase);
  }

  async function updateCaseStatus(caseId, status) {
    if (!STATUS_ORDER.includes(status)) {
      throw new Error(`Unknown status: ${status}`);
    }

    const state = loadState();
    const caseItem = state.cases.find(item => item.id === caseId);
    if (!caseItem) {
      throw new Error(`Case not found: ${caseId}`);
    }

    caseItem.status = status;
    state.activities.unshift({
      id: `ACT-${state.activities.length + 1}`,
      caseId,
      body: `Case moved to ${status}.`,
      at: "2026-05-25 10:20"
    });
    saveState(state);
    return delay(caseItem);
  }

  async function reset() {
    const state = clone(global.CASETRACK_SEED);
    saveState(state);
    return delay(state);
  }

  global.CaseTrackService = {
    buildSummary,
    createCase,
    getActivities,
    getCases,
    getOwner,
    getOwnerLoad,
    getOwners,
    getState,
    getSummary,
    reset,
    updateCaseStatus,
    STATUS_ORDER
  };

  if (typeof module !== "undefined") {
    module.exports = global.CaseTrackService;
  }
})(typeof window !== "undefined" ? window : globalThis);
