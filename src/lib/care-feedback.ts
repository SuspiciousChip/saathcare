export function getCheckInConfirmation(input: {
  urgent: boolean;
  taskCount: number;
}): string {
  if (input.urgent && input.taskCount > 0) {
    return `Urgent language detected. Review the ${input.taskCount} new care task${input.taskCount === 1 ? "" : "s"}.`;
  }
  if (input.urgent) {
    return "Urgent language detected. Review the saved check-in.";
  }
  if (input.taskCount > 0) {
    return `${input.taskCount} care task${input.taskCount === 1 ? "" : "s"} created.`;
  }
  return "Check-in saved. No task phrases were detected.";
}
