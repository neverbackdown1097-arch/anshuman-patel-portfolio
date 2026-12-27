/** Last word of a headline line, set in the orange italic serif. */
export function Accent({ line }: { line: string }) {
  const words = line.split(" ");
  const last = words.pop()!;
  return (
    <>
      {words.join(" ")}{" "}
      <span className="font-serif normal-case italic tracking-normal text-signal">{last.toLowerCase()}</span>
    </>
  );
}

export function accentLast(lines: readonly string[]) {
  return lines.map((line, i) => (i === lines.length - 1 ? <Accent key={i} line={line} /> : line));
}
