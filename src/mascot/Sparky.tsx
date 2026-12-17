import { useId } from 'react';
import type { Mood, Stage } from '../logic/progress';

interface Props {
  stage: Stage;
  mood: Mood;
  size?: number;
  animated?: boolean;
  /** Greyed-out silhouette for locked stages */
  locked?: boolean;
  /** Holiday look: sunglasses on any stage */
  holiday?: boolean;
  title?: string;
}

/* Sparky the spark: original flat-vector fire buddy. A warm teardrop body with a crown of
   flames that grows with every stage. ViewBox 200×220, face around y≈135–160. */

const INK = '#2b1408';
const FLAME = '#f2531b';
const FLAME_IN = '#ffc53d';
const LIMB = '#de5410';
const BLUSH = '#ff4d4d';
const SPARK = '#ffd23f';

/** One flame tongue: base centred on (x, y), `w` wide, `h` tall, tip leaning by `lean`. */
function tongue(x: number, y: number, w: number, h: number, lean: number) {
  const l = x - w / 2;
  const r = x + w / 2;
  const tx = x + lean;
  const ty = y - h;
  return `M${l},${y} C${l - w * 0.08},${y - h * 0.5} ${tx - w * 0.32},${y - h * 0.62} ${tx},${ty} C${tx + w * 0.1},${y - h * 0.55} ${r + w * 0.12},${y - h * 0.42} ${r},${y} Z`;
}

type T = [x: number, y: number, w: number, h: number, lean: number];

const CROWNS: Record<Stage, T[]> = {
  seed: [[100, 96, 26, 34, 4]],
  sprout: [
    [80, 104, 24, 30, -8],
    [120, 104, 24, 30, 8],
    [100, 96, 32, 50, 3],
  ],
  sapling: [
    [72, 108, 30, 48, -12],
    [128, 108, 30, 48, 12],
    [100, 96, 40, 74, 4],
  ],
  bud: [
    [54, 130, 22, 30, -14],
    [146, 130, 22, 30, 14],
    [72, 110, 32, 54, -14],
    [128, 110, 32, 54, 14],
    [100, 96, 42, 80, 5],
  ],
  bloom: [
    [50, 134, 24, 38, -16],
    [150, 134, 24, 38, 16],
    [70, 110, 34, 64, -16],
    [130, 110, 34, 64, 16],
    [100, 96, 46, 90, 5],
  ],
  tree: [
    [46, 138, 26, 44, -18],
    [154, 138, 26, 44, 18],
    [68, 112, 36, 72, -18],
    [132, 112, 36, 72, 18],
    [100, 96, 50, 100, 6],
  ],
};

function Crown({ stage, mood }: { stage: Stage; mood: Mood }) {
  // Droopy flames sag, sleepy/resting flames burn low, cheering flames roar.
  const k = mood === 'droopy' ? 0.62 : mood === 'sleepy' || mood === 'rest' ? 0.8 : mood === 'cheer' ? 1.12 : 1;
  return (
    <g className="pip-top">
      <g transform={`translate(100 104) scale(1 ${k}) translate(-100 -104)`}>
        {CROWNS[stage].map(([x, y, w, h, lean], i) => (
          <g key={i} className="spark-tongue" style={{ animationDelay: `${-i * 0.37}s` }}>
            <path d={tongue(x, y, w, h, lean)} fill={FLAME} />
            <path d={tongue(x + lean * 0.15, y + 2, w * 0.52, h * 0.62, lean * 0.6)} fill={FLAME_IN} />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Sunglasses. `perched` = pushed up on Sparky's head (used when the eyes are closed or sad). */
function Shades({ perched = false }: { perched?: boolean }) {
  return (
    <g className="pip-shades" transform={perched ? 'translate(100 106) scale(0.86) translate(-100 -136)' : undefined}>
      <path d="M62,126 H96 V138 Q96,148 86,148 H72 Q62,148 62,138 Z" fill={INK} />
      <path d="M104,126 H138 V138 Q138,148 128,148 H114 Q104,148 104,138 Z" fill={INK} />
      <path d="M96,130 H104" stroke={INK} strokeWidth={4} />
      <path d="M68,131 L78,131" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      <path d="M110,131 L120,131" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

function Eyes({ mood, shades }: { mood: Mood; shades: boolean }) {
  if (shades) return <Shades />;
  if (mood === 'sleepy' || mood === 'rest') {
    return (
      <g stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
        <path d="M71,136 Q79,142 87,136" />
        <path d="M113,136 Q121,142 129,136" />
      </g>
    );
  }
  const ry = mood === 'droopy' ? 6.5 : 9;
  const cy = mood === 'droopy' ? 138 : 135;
  return (
    <g>
      <g className="pip-eyes">
        <ellipse cx={79} cy={cy} rx={7.5} ry={ry} fill={INK} />
        <ellipse cx={121} cy={cy} rx={7.5} ry={ry} fill={INK} />
        <circle cx={82} cy={cy - 3.5} r={2.8} fill="#fff" />
        <circle cx={124} cy={cy - 3.5} r={2.8} fill="#fff" />
      </g>
      {mood === 'droopy' && (
        <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
          <path d="M70,126 L86,121" />
          <path d="M114,121 L130,126" />
        </g>
      )}
      {mood === 'worried' && (
        <g>
          <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
            <path d="M70,125 L86,119" />
            <path d="M114,119 L130,125" />
          </g>
          <path d="M148,108 C154,118 156,124 151,128 C146,132 140,126 143,119 Z" fill="#7cc4fa" />
        </g>
      )}
      {mood === 'cheer' && (
        <g stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none">
          <path d="M71,121 Q79,116 87,121" />
          <path d="M113,121 Q121,116 129,121" />
        </g>
      )}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'happy':
      return <path d="M89,151 Q100,162 111,151" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
    case 'cheer':
      return (
        <g>
          <path d="M86,149 Q100,170 114,149 Z" fill={INK} strokeLinejoin="round" />
          <ellipse cx={100} cy={160} rx={6} ry={3.5} fill="#ff7a93" />
        </g>
      );
    case 'worried':
      return <path d="M89,156 q5.5,-5 11,0 t11,0" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
    case 'rest':
    case 'sleepy':
      return <ellipse cx={100} cy={155} rx={4} ry={5} fill={INK} />;
    case 'droopy':
      return <path d="M90,159 Q100,149 110,159" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
  }
}

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      className="pip-sparkle"
      d="M0,-10 C1.5,-2.5 2.5,-1.5 10,0 C2.5,1.5 1.5,2.5 0,10 C-1.5,2.5 -2.5,1.5 -10,0 C-2.5,-1.5 -1.5,-2.5 0,-10 Z"
      fill={SPARK}
      transform={`translate(${x} ${y}) scale(${s})`}
    />
  );
}

export function Sparky({ stage, mood, size = 160, animated = true, locked = false, title, holiday = false }: Props) {
  const id = useId().replace(/:/g, '');
  // Holidays (and Supernova) always wear sunnies: over the eyes when Sparky is awake,
  // pushed up on the head when sleepy, resting or droopy so you can still see the face.
  const wearsShades = stage === 'tree' || holiday;
  const eyesClosedOrSad = mood === 'sleepy' || mood === 'rest' || mood === 'droopy';
  const shades = wearsShades && !eyesClosedOrSad;
  const perchedShades = wearsShades && eyesClosedOrSad;
  const armsUp = mood === 'cheer';
  const big = stage === 'bloom' || stage === 'tree';
  return (
    <svg
      width={size}
      height={(size * 220) / 200}
      viewBox="0 0 200 220"
      className={`pip sparky${animated ? ' pip-anim' : ''}${locked ? ' pip-locked' : ''} pip-mood-${mood}`}
      role="img"
      aria-label={title ?? `Sparky the ${stage}, feeling ${mood}`}
    >
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a1a" />
          <stop offset="0.55" stopColor="#ff9a2e" />
          <stop offset="1" stopColor="#ffc457" />
        </linearGradient>
        <radialGradient id={`g${id}`}>
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="pip-ground" cx={100} cy={208} rx={52} ry={7} fill="var(--pip-shadow)" />
      {!locked && <circle cx={100} cy={130} r={big ? 104 : 84} fill={`url(#g${id})`} className="spark-aura" />}
      {stage === 'tree' && !locked && <circle cx={100} cy={132} r={94} fill="none" stroke="#ffb347" strokeWidth={3} strokeDasharray="2 11" strokeLinecap="round" opacity={0.7} className="spark-halo" />}
      {mood === 'droopy' && !locked && (
        <g className="pip-cloud">
          <path d="M140,26 a12,12 0 0 1 22,-6 a10,10 0 0 1 17,8 a8,8 0 0 1 -2,16 h-36 a9,9 0 0 1 -1,-18 Z" fill="#94a3b8" />
          <path d="M148,50 l-3,8 M160,50 l-3,8 M172,50 l-3,8" stroke="#60a5fa" strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
      <g className="pip-body">
        <g className="pip-sway">
          <Crown stage={stage} mood={mood} />
        </g>
        {/* arms */}
        {armsUp ? (
          <>
            <ellipse cx={38} cy={118} rx={9} ry={16} fill={LIMB} transform="rotate(-35 38 118)" />
            <ellipse cx={162} cy={118} rx={9} ry={16} fill={LIMB} transform="rotate(35 162 118)" />
          </>
        ) : (
          <>
            <ellipse cx={42} cy={158} rx={9} ry={15} fill={LIMB} transform={`rotate(${mood === 'droopy' ? 8 : 22} 42 158)`} />
            <ellipse cx={158} cy={158} rx={9} ry={15} fill={LIMB} transform={`rotate(${mood === 'droopy' ? -8 : -22} 158 158)`} />
          </>
        )}
        {/* feet */}
        <ellipse cx={78} cy={199} rx={15} ry={8} fill={LIMB} />
        <ellipse cx={122} cy={199} rx={15} ry={8} fill={LIMB} />
        {/* body: a warm teardrop */}
        <path d="M100,74 C118,96 163,112 163,150 C163,182 135,202 100,202 C65,202 37,182 37,150 C37,112 82,96 100,74 Z" fill={`url(#b${id})`} />
        <ellipse cx={100} cy={176} rx={38} ry={20} fill="#ffe7b0" opacity={0.5} />
        <ellipse cx={70} cy={118} rx={10} ry={6} fill="#fff" opacity={0.5} transform="rotate(-38 70 118)" />
        {stage === 'tree' && !locked && <path d="M104,170 L92,186 H100 L96,198 L110,180 H102 Z" fill="#fff4cc" />}
        {!locked && (
          <>
            <ellipse cx={64} cy={154} rx={9.5} ry={6} fill={BLUSH} opacity={0.35} />
            <ellipse cx={136} cy={154} rx={9.5} ry={6} fill={BLUSH} opacity={0.35} />
            <Eyes mood={mood} shades={shades} />
            {perchedShades && <Shades perched />}
            <Mouth mood={mood} />
          </>
        )}
      </g>
      {!locked && big && mood !== 'droopy' && (
        <g>
          <Sparkle x={26} y={96} s={0.6} />
          <Sparkle x={176} y={110} s={0.5} />
        </g>
      )}
      {mood === 'cheer' && !locked && (
        <g>
          <Sparkle x={30} y={80} />
          <Sparkle x={172} y={92} s={0.8} />
          <Sparkle x={22} y={178} s={0.6} />
          <Sparkle x={178} y={170} s={0.7} />
        </g>
      )}
      {(mood === 'sleepy' || mood === 'rest') && !locked && (
        <g className="pip-zzz" fill="var(--text-2)" fontWeight={900} fontFamily="var(--font)">
          <text x={150} y={100} fontSize={18}>
            z
          </text>
          <text x={164} y={82} fontSize={24}>
            Z
          </text>
        </g>
      )}
    </svg>
  );
}
