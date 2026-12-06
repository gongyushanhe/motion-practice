import type { CSSProperties } from "react";

export const Spark = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M12 1C13 7 17 11 23 12C17 13 13 17 12 23C11 17 7 13 1 12C7 11 11 7 12 1Z" fill="currentColor" />
  </svg>
);

const BackArtwork = ({ id }: { id: string }) => (
  <svg className="back-art" viewBox="0 0 680 795" fill="none" aria-hidden>
    <defs>
      <pattern id={`lattice-${id}`} width="36" height="36" patternUnits="userSpaceOnUse">
        <path d="M18 0L36 18L18 36L0 18Z" stroke="#e89b81" strokeOpacity=".18" />
        <circle cx="18" cy="18" r="1.25" fill="#e89b81" fillOpacity=".45" />
      </pattern>
      <linearGradient id={`ink-${id}`} x1="120" y1="100" x2="500" y2="720" gradientUnits="userSpaceOnUse">
        <stop stopColor="#e5a590" />
        <stop offset=".48" stopColor="#fbd0a4" />
        <stop offset="1" stopColor="#b96669" />
      </linearGradient>
    </defs>
    <rect x="35" y="35" width="610" height="725" rx="22" fill={`url(#lattice-${id})`} />
    <g stroke={`url(#ink-${id})`}>
      <rect x="24" y="24" width="632" height="747" rx="29" strokeWidth="2" />
      <rect x="36" y="36" width="608" height="723" rx="21" strokeWidth=".8" />
      <path d="M340 97C470 97 547 202 547 398S470 698 340 698 133 594 133 398 210 97 340 97Z" fill="#661e2d" strokeWidth="1.5" />
      <path d="M340 110C461 110 531 212 531 398S461 685 340 685 149 584 149 398 219 110 340 110Z" strokeWidth=".85" />
      <ellipse cx="340" cy="389" rx="163" ry="186" strokeWidth=".85" />
      <ellipse cx="340" cy="389" rx="154" ry="176" strokeWidth="1.4" strokeDasharray="1 6" />
      {Array.from({ length: 18 }, (_, index) => (
        <ellipse key={index} cx="340" cy="389" rx="70" ry="148" transform={`rotate(${index * 10} 340 389)`} strokeWidth="1" opacity=".62" />
      ))}
      <circle cx="340" cy="389" r="47" fill="#6c2330" strokeWidth="1.3" />
      <path d="M340 414L316 390C302 376 325 356 340 374C355 356 378 376 364 390Z" strokeWidth="2" />
      <path d="M61 399H113M567 399H619M340 131V176M340 622V661" strokeWidth="1.2" />
      <path d="M81 71q35 0 35 35M599 71q-35 0-35 35M81 724q35 0 35-35M599 724q-35 0-35-35" strokeWidth="1.3" />
    </g>
    <g fill="#f4c3a3">
      <path d="M86 389L93 399L86 409L79 399ZM594 389L601 399L594 409L587 399ZM340 143L347 153L340 163L333 153Z" />
      <circle cx="81" cy="71" r="3" /><circle cx="599" cy="71" r="3" />
      <circle cx="81" cy="724" r="3" /><circle cx="599" cy="724" r="3" />
    </g>
  </svg>
);

export type Pose = {
  x: number;
  y: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  blur: number;
  opacity: number;
};

type CardProps = { pose: Pose; lines: string[]; number: string };

export const Card = ({ pose, lines, number }: CardProps) => {
  const { x, y, scale, rx, ry, rz, blur, opacity } = pose;
  const facing = Math.abs(Math.cos(ry * Math.PI / 180));

  return (
    <div className="hero-card" style={{
      left: x,
      top: y,
      opacity,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      transform: `translate(-50%, -50%) scale(${scale})`,
    }}>
      <div className="card-mesh" style={{
        transform: `rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`,
        "--ink-shade": (1 - facing) * 0.37,
        "--sheen": Math.abs(Math.sin(ry * Math.PI / 180)) * 0.25,
      } as CSSProperties}>
        <div className="card-face paper-front">
          <div className="paper-border" />
          <div className="paper-top"><span>AFTER HOURS</span><Spark /></div>
          <div className="paper-question">
            {lines.map((line, index) => <div key={index}>{line}</div>)}
          </div>
          <div className="paper-bottom">
            <span>默契问答</span><span className="paper-number">{number} / 02</span>
          </div>
        </div>
        <div className="card-face paper-back">
          <BackArtwork id={number} />
          <div className="back-wordmark">午夜来信</div>
        </div>
      </div>
    </div>
  );
};
