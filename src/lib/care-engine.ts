import {
  CareTask,
  CheckIn,
  DashboardResponse,
  ExtractionPreview,
  FamilyMember,
  TaskCategory,
} from "./types";

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    name: "Aarav",
    relation: "Son",
    city: "Bengaluru",
    initials: "AA",
    color: "bg-teal-700 text-white",
  },
  {
    name: "Priya",
    relation: "Daughter",
    city: "Mumbai",
    initials: "PR",
    color: "bg-amber-600 text-white",
  },
  {
    name: "Rohan",
    relation: "Son",
    city: "Delhi",
    initials: "RO",
    color: "bg-indigo-600 text-white",
  },
  {
    name: "Meera",
    relation: "Daughter-in-law",
    city: "Pune",
    initials: "ME",
    color: "bg-emerald-700 text-white",
  },
];

export const DEMO_CHECK_IN = {
  parentName: "Kamla Devi",
  city: "Jaipur",
  message:
    "I took my morning medicine. My BP tablets will finish in two days. The doctor asked me to return on Friday. I have had chest pain since this morning.",
};

export const PRESET_CHECK_INS = [
  {
    label: "Hackathon Demo (All Signals)",
    parentName: "Kamla Devi",
    city: "Jaipur",
    message: DEMO_CHECK_IN.message,
    badge: "Urgent + 2 Tasks",
  },
  {
    label: "Household & Ration",
    parentName: "Rameshwar Sharma",
    city: "Lucknow",
    message:
      "Morning walk went well. Cooking gas cylinder is almost empty and we need groceries and milk before evening.",
    badge: "Household",
  },
  {
    label: "Routine Safe Update",
    parentName: "Sunita Verma",
    city: "Nagpur",
    message:
      "Slept well last night and had breakfast on time. Everything is fine at home today.",
    badge: "All Clear",
  },
];

const URGENT_PHRASES = [
  "chest pain",
  "difficulty breathing",
  "shortness of breath",
  "unconscious",
  "severe bleeding",
  "fell down",
  "fell",
  "a fall",
  "fainted",
  "fall",
];

const MEDICATION_RULES: { pattern: RegExp; title: string }[] = [
  {
    pattern: /(?:bp\s+tablets?|tablets?|medicine|medicines|pills?|insulin|syrup)[^.]*(?:finish|running out|over|empty|refill|need more)/i,
    title: "Refill prescribed medication",
  },
  {
    pattern: /(?:refill|finish in \d+ days?|running low on (?:medicine|tablets|pills))/i,
    title: "Order medicine refill",
  },
  {
    pattern: /(?:missed|skipped)\s+(?:my\s+)?(?:medicine|tablet|tablets|dose)/i,
    title: "Follow up on missed medication dose",
  },
];

const APPOINTMENT_RULES: { pattern: RegExp; title: string }[] = [
  {
    pattern: /(?:doctor|clinic|hospital)[^.]*(?:return|visit|follow[- ]?up|appointment|checkup|check-up|see)/i,
    title: "Schedule & coordinate doctor visit",
  },
  {
    pattern: /(?:appointment|checkup|check-up|blood test|lab test|scan)\s*(?:on|this|next|tomorrow)?/i,
    title: "Coordinate upcoming medical appointment",
  },
];

const HOUSEHOLD_RULES: { pattern: RegExp; title: string }[] = [
  {
    pattern: /(?:groceries|grocery|milk|vegetables|ration|gas cylinder|cylinder|water|electricity|plumber|electrician|maid|repair)/i,
    title: "Arrange household & essentials support",
  },
];

function findFirstMatch(
  text: string,
  rules: { pattern: RegExp; title: string }[]
): { matchedPhrase: string; title: string } | null {
  for (const rule of rules) {
    const match = text.match(rule.pattern);
    if (match) {
      return { matchedPhrase: match[0].trim(), title: rule.title };
    }
  }
  return null;
}

export function analyzeCheckInText(text: string): ExtractionPreview {
  const lower = text.toLowerCase();
  const urgentMatches: string[] = [];

  for (const phrase of URGENT_PHRASES) {
    // Avoid matching "fall" inside "falling" unless word boundary
    const regex = new RegExp(`\\b${phrase.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (regex.test(lower)) {
      if (!urgentMatches.some((m) => m.includes(phrase) || phrase.includes(m))) {
        urgentMatches.push(phrase);
      }
    }
  }

  const categories: ExtractionPreview["categories"] = [];

  const medMatch = findFirstMatch(text, MEDICATION_RULES);
  if (medMatch) {
    categories.push({
      category: "medication",
      matchedPhrase: medMatch.matchedPhrase,
      proposedTitle: medMatch.title,
      proposedDescription: `Detected from: "${medMatch.matchedPhrase}"`,
    });
  }

  const apptMatch = findFirstMatch(text, APPOINTMENT_RULES);
  if (apptMatch) {
    categories.push({
      category: "appointment",
      matchedPhrase: apptMatch.matchedPhrase,
      proposedTitle: apptMatch.title,
      proposedDescription: `Detected from: "${apptMatch.matchedPhrase}"`,
    });
  }

  const houseMatch = findFirstMatch(text, HOUSEHOLD_RULES);
  if (houseMatch) {
    categories.push({
      category: "household",
      matchedPhrase: houseMatch.matchedPhrase,
      proposedTitle: houseMatch.title,
      proposedDescription: `Detected from: "${houseMatch.matchedPhrase}"`,
    });
  }

  // Build non-overlapping highlights for the live X-Ray view
  const spans: { start: number; end: number; type: "urgent" | TaskCategory }[] = [];

  for (const phrase of urgentMatches) {
    const idx = lower.indexOf(phrase);
    if (idx !== -1) {
      spans.push({ start: idx, end: idx + phrase.length, type: "urgent" });
    }
  }

  for (const cat of categories) {
    const idx = lower.indexOf(cat.matchedPhrase.toLowerCase());
    if (idx !== -1) {
      const overlaps = spans.some(
        (s) => idx < s.end && idx + cat.matchedPhrase.length > s.start
      );
      if (!overlaps) {
        spans.push({
          start: idx,
          end: idx + cat.matchedPhrase.length,
          type: cat.category,
        });
      }
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const highlights: ExtractionPreview["highlights"] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      highlights.push({ text: text.slice(cursor, span.start), type: "normal" });
    }
    highlights.push({
      text: text.slice(span.start, span.end),
      type: span.type,
    });
    cursor = span.end;
  }
  if (cursor < text.length) {
    highlights.push({ text: text.slice(cursor), type: "normal" });
  }

  return {
    urgent: urgentMatches.length > 0,
    urgentMatches,
    categories,
    highlights,
  };
}

export function createInitialSeedData(): {
  checkIns: CheckIn[];
  tasks: CareTask[];
} {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

  const checkIns: CheckIn[] = [
    {
      id: "chk-102",
      parentName: "Rameshwar Sharma",
      city: "Lucknow",
      message:
        "Had lunch on time. Sugar tablets are almost over and need groceries for the week.",
      urgent: false,
      urgentMatches: [],
      detectedCategories: ["medication", "household"],
      createdAt: minsAgo(48),
    },
    {
      id: "chk-101",
      parentName: "Kamla Devi",
      city: "Jaipur",
      message:
        "Lab test report came back. Need to book a follow-up visit with Dr. Mehta next week.",
      urgent: false,
      urgentMatches: [],
      detectedCategories: ["appointment"],
      createdAt: minsAgo(165),
    },
  ];

  const tasks: CareTask[] = [
    {
      id: "tsk-203",
      checkInId: "chk-102",
      parentName: "Rameshwar Sharma",
      category: "medication",
      title: "Refill prescribed medication",
      description: 'Detected from: "Sugar tablets are almost over"',
      matchedRule: "medication.refill",
      status: "open",
      assignee: "Priya",
      urgent: false,
      createdAt: minsAgo(48),
      completedAt: null,
    },
    {
      id: "tsk-202",
      checkInId: "chk-102",
      parentName: "Rameshwar Sharma",
      category: "household",
      title: "Arrange household & essentials support",
      description: 'Detected from: "groceries"',
      matchedRule: "household.essentials",
      status: "open",
      assignee: null,
      urgent: false,
      createdAt: minsAgo(48),
      completedAt: null,
    },
    {
      id: "tsk-201",
      checkInId: "chk-101",
      parentName: "Kamla Devi",
      category: "appointment",
      title: "Coordinate upcoming medical appointment",
      description: 'Detected from: "follow-up visit with Dr. Mehta"',
      matchedRule: "appointment.visit",
      status: "completed",
      assignee: "Aarav",
      urgent: false,
      createdAt: minsAgo(165),
      completedAt: minsAgo(90),
    },
  ];

  return { checkIns, tasks };
}

export function computeDashboard(
  checkIns: CheckIn[],
  tasks: CareTask[]
): DashboardResponse {
  const open = tasks.filter((t) => t.status === "open").length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const urgent = checkIns.filter((c) => c.urgent).length;

  return {
    checkIns,
    tasks,
    counts: {
      open,
      completed,
      urgent,
      totalCheckIns: checkIns.length,
    },
  };
}
