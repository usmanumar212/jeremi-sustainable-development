import { Fragment, type ReactNode } from "react";
import { HoverWord } from "@/components/hover-word";

export interface HoverSpec {
  word: string;
  bg: string;
  text?: string;
}

export function renderHeadingWithHovers(text: string, specs: HoverSpec[]): ReactNode {
  let nodes: ReactNode[] = [text];
  for (let s = 0; s < specs.length; s++) {
    const spec = specs[s];
    const next: ReactNode[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const piece = nodes[i];
      if (typeof piece !== "string") { next.push(piece); continue; }
      const idx = piece.indexOf(spec.word);
      if (idx === -1) { next.push(piece); continue; }
      if (idx > 0) next.push(piece.slice(0, idx));
      next.push(
        <HoverWord
          key={`hw-${s}-${i}`}
          bg={spec.bg}
          text={spec.text}
        >
          {spec.word}
        </HoverWord>
      );
      const after = piece.slice(idx + spec.word.length);
      if (after) next.push(after);
    }
    nodes = next;
  }
  return nodes.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}
