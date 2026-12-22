/**
 * A question and its answer are one exchange.
 *
 * Deleting either side removes the pair, so an orphaned answer cannot sit above
 * the next question. Pure, so the rule is testable without mounting the panel.
 */
export function removeExchange(messages, index) {
  if (!Array.isArray(messages) || !messages[index]) return messages;

  const entry = messages[index];
  const previous = messages[index - 1];
  const next = messages[index + 1];

  let start = index;
  let count = 1;

  if (entry.role === "user" && next?.role === "assistant") {
    count = 2;
  } else if (entry.role === "assistant" && previous?.role === "user") {
    start = index - 1;
    count = 2;
  }

  return [...messages.slice(0, start), ...messages.slice(start + count)];
}
