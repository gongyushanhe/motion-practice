import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Card, Spark, type Pose } from "./Card";

type Keyframe = readonly [time: number, pose: Pose, ease?: (value: number) => number];
const settle = Easing.bezier(0.17, 0.77, 0.31, 1);
const accelerate = Easing.bezier(0.47, 0, 0.8, 0.43);
const turn = Easing.bezier(0.32, 0.04, 0.34, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const firstCard: Keyframe[] = [
  [0, { x: 474, y: 1730, scale: 1.32, rx: 34, ry: -54, rz: 24, blur: 16, opacity: 1 }],
  [0.56, { x: 531, y: 1065, scale: 1.04, rx: 7, ry: -10, rz: 6, blur: 0, opacity: 1 }, settle],
  [2.22, { x: 552, y: 970, scale: 1.01, rx: -3, ry: 1, rz: -9, blur: 0, opacity: 1 }],
  [2.59, { x: 597, y: 828, scale: 1.04, rx: -7, ry: 38, rz: -17, blur: 2, opacity: 1 }, accelerate],
  [2.93, { x: 838, y: 279, scale: 1.21, rx: -24, ry: 143, rz: -37, blur: 11, opacity: 1 }],
  [3.15, { x: 1075, y: -320, scale: 1.36, rx: -39, ry: 207, rz: -49, blur: 18, opacity: 0 }],
];

const secondCard: Keyframe[] = [
  [2.5, { x: 252, y: 1830, scale: 1.37, rx: 43, ry: -65, rz: -30, blur: 18, opacity: 0 }],
  [2.62, { x: 371, y: 1430, scale: 1.17, rx: 29, ry: -37, rz: -12, blur: 12, opacity: 1 }],
  [3.06, { x: 534, y: 1057, scale: 1.03, rx: 3, ry: 10, rz: 7, blur: 0, opacity: 1 }, settle],
  [4.7, { x: 525, y: 984, scale: 1.01, rx: -4, ry: 1, rz: -4, blur: 0, opacity: 1 }],
  [5.05, { x: 537, y: 952, scale: 1.03, rx: -7, ry: 74, rz: -9, blur: 3.5, opacity: 1 }, accelerate],
  [5.43, { x: 539, y: 966, scale: 1.05, rx: 0, ry: 187, rz: -5, blur: 0, opacity: 1 }, turn],
  [5.82, { x: 540, y: 961, scale: 1.025, rx: -3, ry: 179, rz: -4, blur: 0, opacity: 1 }, settle],
  [6.2, { x: 540, y: 950, scale: 1.025, rx: -2, ry: 179, rz: -3, blur: 0, opacity: 1 }],
];

const poseAt = (time: number, keyframes: Keyframe[]): Pose => {
  const nextIndex = keyframes.findIndex(([at]) => at > time);
  if (nextIndex === 0) return keyframes[0][1];
  if (nextIndex === -1) return keyframes[keyframes.length - 1][1];
  const [start, from] = keyframes[nextIndex - 1];
  const [end, to, ease] = keyframes[nextIndex];
  const progress = interpolate(time, [start, end], [0, 1], { ...clamp, easing: ease });
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    scale: from.scale + (to.scale - from.scale) * progress,
    rx: from.rx + (to.rx - from.rx) * progress,
    ry: from.ry + (to.ry - from.ry) * progress,
    rz: from.rz + (to.rz - from.rz) * progress,
    blur: from.blur + (to.blur - from.blur) * progress,
    opacity: from.opacity + (to.opacity - from.opacity) * progress,
  };
};

// Screen-space anchors keep the middle clear as the cards travel at different depths.
const backgroundCards = [
  [145, 134, 161, -24, 35, 5, 0.37, 27, 0],
  [363, 377, 105, 20, -33, 5, 0.22, 15, 1],
  [700, 97, 207, 38, 39, 8, 0.30, 34, 0],
  [1018, 259, 216, -24, -30, 7, 0.50, 31, 0],
  [812, 452, 139, 24, 47, 7, 0.50, 25, 1],
  [115, 471, 285, -31, 34, 8, 0.55, 34, 1],
  [1030, 629, 148, -30, -38, 10, 0.31, 31, 0],
  [8, 944, 260, 31, 51, 12, 0.54, 39, 0],
  [1074, 1177, 250, -28, -28, 15, 0.69, 40, 1],
  [42, 1338, 170, 23, -43, 9, 0.55, 27, 1],
  [262, 1417, 145, -35, -34, 5, 0.38, 23, 0],
  [927, 1458, 229, 29, 42, 8, 0.51, 35, 0],
  [440, 1597, 194, 22, 50, 6, 0.43, 27, 0],
  [717, 1600, 168, -22, -34, 6, 0.44, 30, 1],
  [91, 1817, 300, -25, -27, 13, 0.70, 43, 0],
  [897, 1834, 331, 45, 31, 15, 0.64, 47, 1],
  [571, 1809, 121, 34, -27, 7, 0.38, 18, 0],
] as const;

const FloatingCards = ({ time }: { time: number }) => (
  <>
    {backgroundCards.map(([x, y, width, rz, ry, blur, opacity, speed, face], index) => {
      const phase = index * 1.79;
      const turn = Math.sin(time * 0.62 + phase);
      const translateX = Math.sin(time * 0.78 + phase) * (19 + width * 0.04);
      return (
        <div className={`float-anchor ${face ? "float-front" : "float-back"}`} key={index} style={{
          left: x + translateX,
          top: y - (time - 2.5) * speed + Math.cos(time * 0.79 + phase) * 35,
          width,
          height: width * 1.17,
          opacity,
          filter: `blur(${blur}px)`,
          transform: `translate(-50%, -50%) perspective(750px) rotateZ(${rz + 11 * turn}deg) rotateX(${15 + 15 * turn}deg) rotateY(${ry + 13 * turn}deg)`,
        }} />
      );
    })}
  </>
);

type Props = { firstQuestion: string[]; secondQuestion: string[]; audio: boolean };

export const AfterHours = ({ firstQuestion, secondQuestion, audio }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  return (
    <AbsoluteFill className="stage">
      <div className="light" style={{ translate: `${Math.sin(time * 0.7) * 73}px ${Math.cos(time * 0.6) * 66}px` }} />
      <FloatingCards time={time} />
      <AbsoluteFill className="vignette" />
      <div className="masthead" style={{
        opacity: interpolate(time, [0.03, 0.66, 5.1, 5.65], [0, 1, 1, 0.26], clamp),
        translate: `0 ${interpolate(time, [0.03, 0.66], [20, 0], { ...clamp, easing: settle })}px`,
      }}>
        <div className="masthead-english"><i /><span>AFTER HOURS</span><i /></div>
        <div className="masthead-title">午夜来信</div>
      </div>
      {time < 3.15 && <Card pose={poseAt(time, firstCard)} lines={firstQuestion} number="01" />}
      {time >= 2.5 && <Card pose={poseAt(time, secondCard)} lines={secondQuestion} number="02" />}
      <div className="deck-mark" style={{
        opacity: interpolate(time, [0.35, 0.9, 4.65, 5.1], [0, 1, 1, 0], clamp),
      }}><i /><Spark size={21} /><i /></div>
      <AbsoluteFill className="film-grain" />
      {audio && <Audio src={staticFile("after-hours.wav")} premountFor={fps} />}
    </AbsoluteFill>
  );
};
