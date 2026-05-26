const CASETRACK_SEED = {
  owners: [
    { id: "owner-1", name: "Brianna", role: "Case Lead", color: "#ff6f91" },
    { id: "owner-2", name: "Maya", role: "Support Specialist", color: "#29b6f6" },
    { id: "owner-3", name: "Jordan", role: "Account Support", color: "#8bc34a" },
    { id: "owner-4", name: "Noah", role: "Escalations", color: "#ffb74d" }
  ],
  cases: [
    {
      id: "CASE-2048",
      customer: "Amelia Johnson",
      company: "Northstar Wellness",
      topic: "Billing adjustment request",
      priority: "High",
      status: "New",
      ownerId: "owner-1",
      mood: "Concerned",
      channel: "Email",
      createdAt: "2026-05-25 09:12",
      dueAt: "Today 3:00 PM",
      slaHours: 6,
      notes: "Customer was charged twice after a subscription plan change and needs an adjustment before end of day."
    },
    {
      id: "CASE-2045",
      customer: "Marcus Rivera",
      company: "BrightPath Logistics",
      topic: "Portal login issue",
      priority: "Urgent",
      status: "In Progress",
      ownerId: "owner-4",
      mood: "Frustrated",
      channel: "Phone",
      createdAt: "2026-05-25 08:35",
      dueAt: "Today 11:30 AM",
      slaHours: 3,
      notes: "Account admin cannot access the customer portal after MFA reset. Operations team is blocked."
    },
    {
      id: "CASE-2039",
      customer: "Priya Shah",
      company: "Lumen Grove",
      topic: "Data export clarification",
      priority: "Normal",
      status: "Waiting on Customer",
      ownerId: "owner-2",
      mood: "Neutral",
      channel: "Chat",
      createdAt: "2026-05-24 14:20",
      dueAt: "Tomorrow 10:00 AM",
      slaHours: 24,
      notes: "Sent export format options and waiting for customer to confirm the preferred file layout."
    },
    {
      id: "CASE-2037",
      customer: "Ethan Brooks",
      company: "Harbor Home Care",
      topic: "Plan upgrade follow-up",
      priority: "Normal",
      status: "In Progress",
      ownerId: "owner-3",
      mood: "Positive",
      channel: "Email",
      createdAt: "2026-05-24 11:05",
      dueAt: "Today 4:30 PM",
      slaHours: 12,
      notes: "Customer requested a summary of plan upgrade options and next steps for approval."
    },
    {
      id: "CASE-2034",
      customer: "Sofia Nguyen",
      company: "Evergreen Dental",
      topic: "Invoice PDF missing details",
      priority: "High",
      status: "Closed",
      ownerId: "owner-1",
      mood: "Resolved",
      channel: "Email",
      createdAt: "2026-05-23 15:45",
      dueAt: "Completed",
      slaHours: 8,
      notes: "Updated invoice template, regenerated the PDF, and confirmed the customer received the corrected document."
    }
  ],
  activities: [
    { id: "ACT-1", caseId: "CASE-2045", body: "Escalated MFA reset to account security team.", at: "2026-05-25 09:02" },
    { id: "ACT-2", caseId: "CASE-2048", body: "Reviewed billing history and found duplicate renewal event.", at: "2026-05-25 09:28" },
    { id: "ACT-3", caseId: "CASE-2039", body: "Sent export options to customer for confirmation.", at: "2026-05-24 15:12" }
  ]
};

if (typeof globalThis !== "undefined") {
  globalThis.CASETRACK_SEED = CASETRACK_SEED;
}

if (typeof module !== "undefined") {
  module.exports = CASETRACK_SEED;
}
