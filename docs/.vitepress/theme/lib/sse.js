/**
 * Minimal Server-Sent Events parser.
 *
 * Kept apart from the component so the framing rules — including the final
 * frame of a stream that ends without a trailing blank line — can be tested.
 */
export function createSseParser(onEvent) {
  let buffer = "";

  const dispatch = (frame) => {
    let event = "message";
    const dataLines = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
    }
    if (!dataLines.length) return;
    try {
      onEvent(event, JSON.parse(dataLines.join("\n")));
    } catch {
      /* ignore malformed frame */
    }
  };

  return {
    /** Feeds a decoded chunk and dispatches every complete frame in it. */
    push(text) {
      buffer += text;
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? "";
      for (const frame of frames) dispatch(frame);
    },
    /** Dispatches whatever is left when the stream ends. */
    flush() {
      const tail = buffer.trim();
      buffer = "";
      if (tail) dispatch(tail);
    }
  };
}
