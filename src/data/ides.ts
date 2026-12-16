/**
 * The Bring-Your-Own-IDE visualizer's content. Each entry is an illustrative
 * build an ARSENAL developer could make from that IDE; the object names follow
 * the ACE naming standard. Nothing here is a usage figure.
 */

export type IdeId = "claude-code" | "vscode" | "cursor" | "intellij" | "cli";

export type IdeBuild = {
  id: IdeId;
  name: string;
  /** How the IDE talks to ARSENAL. */
  via: string;
  prompt: string;
  sail: { name: string; snippet: string };
  process: { name: string; steps: string[] };
  aiAction: { name: string; detail: string };
};

export const IDES: IdeBuild[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    via: "MCP server and appian-dev CLI",
    prompt: "Build a readiness dashboard for motor pool equipment.",
    sail: {
      name: "ACE_EquipmentReadinessDashboard",
      snippet: `a!gridField(
  data: recordType!ACE Equipment,
  columns: {
    a!gridColumn(label: "Status",
      value: fv!row[ACE Equipment.status])
  }
)`,
    },
    process: { name: "ACE Submit Readiness Report", steps: ["Start form", "Validate", "Write records"] },
    aiAction: { name: "Summarize maintenance notes", detail: "Condenses 30 days of work orders into a status line." },
  },
  {
    id: "vscode",
    name: "VS Code",
    via: "Extension and local YAML branch",
    prompt: "Add an intake form for training range requests.",
    sail: {
      name: "ACE_RangeRequestForm",
      snippet: `a!formLayout(
  contents: {
    a!dateField(label: "Requested date",
      value: ri!request.date,
      saveInto: ri!request.date)
  }
)`,
    },
    process: { name: "ACE Route Range Request", steps: ["Intake", "Range control review", "Notify unit"] },
    aiAction: { name: "Check request completeness", detail: "Flags missing safety officer and unit details." },
  },
  {
    id: "cursor",
    name: "Cursor",
    via: "MCP server",
    prompt: "Create a supply request tracker with approvals.",
    sail: {
      name: "ACE_SupplyRequestList",
      snippet: `a!recordActionField(
  actions: {
    a!recordActionItem(
      action: recordType!ACE Supply Request
        .actions.newRequest)
  }
)`,
    },
    process: { name: "ACE Approve Supply Request", steps: ["Submit", "S4 approval", "Write records"] },
    aiAction: { name: "Classify request priority", detail: "Sorts requests into routine, priority and emergency." },
  },
  {
    id: "intellij",
    name: "IntelliJ",
    via: "Plug-in and appian-dev CLI",
    prompt: "Expose personnel readiness to a reporting service.",
    sail: {
      name: "ACE_PersonnelReadinessSummary",
      snippet: `a!queryRecordType(
  recordType: recordType!ACE Soldier,
  fields: a!aggregationFields(
    groupings: {...},
    measures: {...}),
  pagingInfo: a!pagingInfo(1, 100)
)`,
    },
    process: { name: "ACE Refresh Readiness Snapshot", steps: ["Timer", "Aggregate", "Write records"] },
    aiAction: { name: "Draft readiness brief", detail: "Writes a one-paragraph brief from the snapshot." },
  },
  {
    id: "cli",
    name: "Terminal CLI",
    via: "appian-dev CLI",
    prompt: "Scaffold a property hand-receipt record and its views.",
    sail: {
      name: "ACE_HandReceiptSummary",
      snippet: `a!sectionLayout(
  label: "Hand receipt",
  contents: {
    a!richTextDisplayField(
      value: rv!record[ACE Hand Receipt.holder])
  }
)`,
    },
    process: { name: "ACE Transfer Property", steps: ["Request", "Gaining sign-off", "Write records"] },
    aiAction: { name: "Extract serial numbers", detail: "Reads serials from an uploaded hand receipt PDF." },
  },
];

/** The three stages every prompt passes through on its way to the sandbox. */
export const ROUTE_STAGES = [
  { id: "prompt", name: "Prompt", detail: "The request from your IDE" },
  { id: "guardrails", name: "Guardrails", detail: "Policy and data-handling checks" },
  { id: "codegen", name: "Code generation", detail: "SAIL, process and AI action drafts" },
] as const;
