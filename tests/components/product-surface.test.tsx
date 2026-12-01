import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Home from "@/app/page";
import { FamilyDashboard } from "@/components/FamilyDashboard";

describe("SaathCare product surface", () => {
  it("opens with the real care workflow and no staged demo content", () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html).toContain("Record a check-in");
    expect(html).toContain("Record the update");
    expect(html).toContain("Detect care needs");
    expect(html).toContain("Assign the follow-up");
    expect(html).toContain("Loading care workspace");
    expect(html).not.toContain("No check-ins yet");
    expect(html).not.toContain("No care tasks yet");
    expect(html).not.toContain("What runs today");
    expect(html).not.toContain("Next integration");
    expect(html).not.toContain("in-memory records");

    expect(html).not.toContain("One-Click Demo Scenarios");
    expect(html).not.toContain("WhatsApp vs. SaathCare");
    expect(html).not.toContain("AWS Architecture &amp; Roadmap");
    expect(html).not.toContain("Kamla Devi");
    expect(html).not.toContain("Rameshwar Sharma");
    expect(html).not.toContain("Use Local");
    expect(html).not.toMatch(/\d+ms/);
    expect(html).not.toContain("Service online");

    expect(html.indexOf("Record a check-in")).toBeLessThan(
      html.indexOf("Record the update")
    );
  });

  it("shows emergency guidance when an urgent check-in exists", () => {
    const html = renderToStaticMarkup(
      <FamilyDashboard
        checkIns={[{
          id: "check-1",
          parentName: "Demo Parent",
          city: "Pune",
          message: "I have chest pain.",
          urgent: true,
          urgentMatches: ["chest pain"],
          detectedCategories: [],
          createdAt: "2026-11-30T12:00:00.000Z",
        }]}
        tasks={[]}
        counts={{ open: 0, completed: 0, urgent: 1, totalCheckIns: 1 }}
        highlightedCheckInId={null}
        onHighlightCheckIn={() => undefined}
        onAssignTask={async () => undefined}
        onToggleTaskStatus={async () => undefined}
      />
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain(
      "contact local emergency services or a trusted person immediately"
    );
  });
});
