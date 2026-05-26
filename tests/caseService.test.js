const assert = require("node:assert/strict");

globalThis.localStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null;
  },
  setItem(key, value) {
    this.data[key] = value;
  }
};

require("../js/seedData");
const service = require("../js/caseService");

async function run() {
  let state = await service.reset();
  assert.equal(state.cases.length, 5);

  const summary = service.buildSummary(state);
  assert.equal(summary.active, 4);
  assert.equal(summary.closed, 1);
  assert.equal(summary.urgent, 1);

  const created = await service.createCase({
    customer: "Taylor Smith",
    topic: "Account profile update",
    priority: "High",
    notes: "Customer needs account profile reviewed before renewal."
  });
  assert.equal(created.status, "New");
  assert.equal(created.priority, "High");

  state = await service.getState();
  assert.equal(state.cases.length, 6);

  const updated = await service.updateCaseStatus(created.id, "In Progress");
  assert.equal(updated.status, "In Progress");

  const owners = await service.getOwnerLoad();
  assert.ok(owners.some(owner => owner.name === "Brianna" && owner.activeCases >= 2));

  await assert.rejects(
    () => service.updateCaseStatus(created.id, "Archived"),
    /Unknown status/
  );

  console.log("All CaseTrack tests passed.");
}

run();
