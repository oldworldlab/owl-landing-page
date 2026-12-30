import type { TopicKey } from "@/data/research";

function Marker({ x, y, letter }: { x: number; y: number; letter: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" fill="var(--accent)" stroke="none" />
      <text
        y="5"
        fill="var(--paper)"
        stroke="none"
        textAnchor="middle"
        fontSize="15"
        fontFamily="var(--mono)"
        fontWeight={500}
      >
        {letter}
      </text>
    </g>
  );
}

function Grating() {
  return (
    <>
      <path
        d="M24 175H54V106H115V175H192V106H253V175H330V106H391V175H468V106H529V175H556V207H24Z"
        fill="url(#section-hatch)"
      />
      <path
        stroke="var(--accent)"
        d="M54 100V29M192 100V29M253 100V29M330 100V29M391 100V29M54 44H192M192 77H253M253 77H330"
      />
      <path
        d="M54 44l11 -4v8ZM192 44l-11 -4v8ZM192 77l11 -4v8ZM253 77l-11 -4v8ZM253 77l11 -4v8ZM330 77l-11 -4v8Z"
        stroke="none"
        fill="var(--accent)"
      />
      <Marker x={222} y={77} letter="A" />
      <Marker x={292} y={77} letter="B" />
      <Marker x={123} y={44} letter="C" />
    </>
  );
}

function ExposureField() {
  return (
    <>
      <rect x="54" y="24" width="472" height="194" />
      <path strokeDasharray="6 4" d="M290 15V229" stroke="var(--accent)" />
      <path d="M95 154H261L284 131H319L342 154H485M95 175H271L294 152H311L334 175H485" />
      {[0, 236].map((x) => (
        <g transform={`translate(${x} 0)`} key={x}>
          {[
            [76, 46],
            [268, 46],
            [76, 196],
            [268, 196],
            [172, 121],
          ].map(([cx, cy]) => (
            <g
              key={`${cx}-${cy}`}
              transform={`translate(${cx} ${cy})`}
              stroke="var(--accent)"
            >
              <circle r="8" />
              <path d="M-14 0H14M0 -14V14" />
            </g>
          ))}
          <path d="M104 80h36m-36 7h36m-36 7h36m-36 7h36m67-21v30m7-30v30m7-30v30m7-30v30" />
        </g>
      ))}
      <path stroke="var(--accent)" d="M172 108V75M90 46h21M290 84h38" />
      <Marker x={172} y={64} letter="A" />
      <Marker x={122} y={46} letter="B" />
      <Marker x={338} y={84} letter="C" />
    </>
  );
}

function Machining() {
  return (
    <>
      <path
        d="M63 192V141H158V75H422V141H517V192Z M213 192V118H367V192Z"
        fill="url(#section-hatch)"
        fillRule="evenodd"
      />
      <path
        fill="var(--accent)"
        opacity=".16"
        d="M158 75V47H422V75Z"
        stroke="none"
      />
      <path
        stroke="var(--accent)"
        d="M158 75V47H422V75"
        strokeDasharray="6 4"
      />
      <path
        stroke="var(--accent)"
        strokeWidth="3"
        d="M158 75H422M63 192H213M367 192H517"
      />
      <path d="M96 192l-14 22h28ZM485 192l-14 22h28Z" />
      <path stroke="var(--accent)" d="M157 61h-44M422 75h44M213 192h82" />
      <Marker x={102} y={61} letter="A" />
      <Marker x={477} y={75} letter="B" />
      <Marker x={306} y={192} letter="C" />
    </>
  );
}

const diagrams = {
  nano: Grating,
  micro: ExposureField,
  hybrid: Machining,
};

export function Schematic({
  topic,
  labels,
  caption,
}: {
  topic: Exclude<TopicKey, "automation">;
  labels: string[];
  caption: string;
}) {
  const Drawing = diagrams[topic];
  return (
    <figure className="guide-drawing">
      <svg
        viewBox="0 0 580 242"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="section-hatch"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M-1 1l2-2M0 9L9 0M8 10l2-2"
              stroke="currentColor"
              opacity=".32"
            />
          </pattern>
        </defs>
        <Drawing />
      </svg>
      <figcaption>
        <ol>
          {labels.map((name, i) => (
            <li key={name}>
              <span className="mono">{String.fromCharCode(65 + i)}</span>
              {name}
            </li>
          ))}
        </ol>
        <span className="mono">{caption}</span>
      </figcaption>
    </figure>
  );
}
