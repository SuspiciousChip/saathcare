import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Home from "@/app/page";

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
    expect(html).toContain(
      "Chat keeps the message. SaathCare keeps the follow-up."
    );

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
});
