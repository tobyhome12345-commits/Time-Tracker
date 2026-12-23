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
// Droopy: rained on and gone out
const ASH = '#5d5a5e';
const WATER = '#7cc4fa';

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
  // Sleepy/resting flames burn low, cheering flames roar. (Droopy has no flames at all.)
  const k = mood === 'sleepy' || mood === 'rest' ? 0.8 : mood === 'cheer' ? 1.12 : 1;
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

/** Sunglasses. `perched` = pushed up on Sparky's head (used when the eyes are closed). */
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

/** A water drop hanging from (x, y). */
function Drop({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="pip-drip" style={{ animationDelay: `${delay}s` }} d="M0,0 C4,7 6,10 6,13 A6,6 0 0 1 -6,13 C-6,10 -4,7 0,0 Z" fill={WATER} />
    </g>
  );
}

/** Droopy's sunnies: snapped at the bridge, one lens cracked, the other missing a chunk, both dripping. */
function BrokenShades() {
  return (
    <g className="pip-shades">
      <g transform="translate(77 104) rotate(-9)">
        <path d="M-17,-11 H17 V1 Q17,11 7,11 H-7 Q-17,11 -17,1 Z M16,-9 L23,-9 L20,-5 L16,-5 Z" fill={INK} />
        <path d="M-7,-11 L-2,-2 L-11,3 M-2,-2 L7,1 L5,11 M7,1 L17,-4" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <g transform="translate(126 107) rotate(15)">
        <path d="M-15.5,-9.5 H15.5 V1 Q15.5,9.5 7,9.5 H-7 Q-15.5,9.5 -15.5,1 Z" fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M-15,-10 H15 L8,-5 L10,-1 L2,0 L3,5 L-4,4 L-7,9 Q-15,9 -15,1 Z M-16,-9 L-22,-7 L-20,-4 L-16,-5 Z" fill={INK} />
        <path d="M-10,-5 H-2" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
      </g>
      <Drop x={66} y={115} s={0.7} />
      <Drop x={136} y={119} s={0.7} delay={-1.1} />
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
  const cy = mood === 'droopy' ? 144 : 135;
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
          <path d="M70,133 L86,128" />
          <path d="M114,128 L130,133" />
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
      return <path d="M90,167 Q100,157 110,167" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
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
  // pushed up on the head when sleepy or resting so you can still see the face, broken when droopy.
  const wearsShades = stage === 'tree' || holiday;
  const eyesClosed = mood === 'sleepy' || mood === 'rest';
  const out = mood === 'droopy' && !locked;
  const shades = wearsShades && !eyesClosed && mood !== 'droopy';
  const limb = out ? ASH : LIMB;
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
          <stop offset="0" stopColor={out ? '#77747a' : '#ff7a1a'} />
          <stop offset="0.55" stopColor={out ? '#918d92' : '#ff9a2e'} />
          <stop offset="1" stopColor={out ? '#aaa6a8' : '#ffc457'} />
        </linearGradient>
        <radialGradient id={`g${id}`}>
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="pip-ground" cx={100} cy={208} rx={52} ry={7} fill="var(--pip-shadow)" />
      {out && <ellipse cx={104} cy={207} rx={68} ry={9} fill={WATER} opacity={0.45} />}
      {!locked && !out && <circle cx={100} cy={130} r={big ? 104 : 84} fill={`url(#g${id})`} className="spark-aura" />}
      {stage === 'tree' && !locked && !out && <circle cx={100} cy={132} r={94} fill="none" stroke="#ffb347" strokeWidth={3} strokeDasharray="2 11" strokeLinecap="round" opacity={0.7} className="spark-halo" />}
      {out && (
        <g transform="translate(-10 0)">
          <path className="pip-rain" d="M66,60 l-4,11 M84,58 l-4,11 M102,60 l-4,11 M120,58 l-4,11 M138,60 l-4,11" stroke="#60a5fa" strokeWidth={4} strokeLinecap="round" />
          <path d="M100,10 a21,21 0 0 1 36,9 a16,16 0 0 1 -2,33 h-70 a16,16 0 0 1 -3,-32 a22,22 0 0 1 39,-10 Z" fill="#94a3b8" />
        </g>
      )}
      {out && <path className="pip-smoke" d="M150,100 C164,90 150,80 163,70 C174,61 162,52 173,40" stroke="#a8a5aa" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.65} />}
      <g className="pip-body">
        {!out && (
          <g className="pip-sway">
            <Crown stage={stage} mood={mood} />
          </g>
        )}
        {/* arms */}
        {armsUp ? (
          <>
            <ellipse cx={38} cy={118} rx={9} ry={16} fill={limb} transform="rotate(-35 38 118)" />
            <ellipse cx={162} cy={118} rx={9} ry={16} fill={limb} transform="rotate(35 162 118)" />
          </>
        ) : (
          <>
            <ellipse cx={42} cy={158} rx={9} ry={15} fill={limb} transform={`rotate(${mood === 'droopy' ? 8 : 22} 42 158)`} />
            <ellipse cx={158} cy={158} rx={9} ry={15} fill={limb} transform={`rotate(${mood === 'droopy' ? -8 : -22} 158 158)`} />
          </>
        )}
        {/* feet */}
        <ellipse cx={78} cy={199} rx={15} ry={8} fill={limb} />
        <ellipse cx={122} cy={199} rx={15} ry={8} fill={limb} />
        {/* body: a warm teardrop */}
        <path
          d={
            out
              ? 'M100,84 C136,84 163,116 163,152 C163,183 135,202 100,202 C65,202 37,183 37,152 C37,116 64,84 100,84 Z'
              : 'M100,74 C118,96 163,112 163,150 C163,182 135,202 100,202 C65,202 37,182 37,150 C37,112 82,96 100,74 Z'
          }
          fill={`url(#b${id})`}
        />
        <ellipse cx={100} cy={176} rx={38} ry={20} fill={out ? '#d4d0d1' : '#ffe7b0'} opacity={0.5} />
        <ellipse cx={70} cy={118} rx={10} ry={6} fill="#fff" opacity={0.5} transform="rotate(-38 70 118)" />
        {stage === 'tree' && !locked && <path d="M104,170 L92,186 H100 L96,198 L110,180 H102 Z" fill={out ? ASH : '#fff4cc'} />}
        {out && (
          <>
            <Drop x={49} y={162} delay={-0.6} />
            <Drop x={148} y={148} s={0.85} delay={-1.6} />
          </>
        )}
        {!locked && (
          <>
            <ellipse cx={64} cy={out ? 160 : 154} rx={9.5} ry={6} fill={BLUSH} opacity={out ? 0.15 : 0.35} />
            <ellipse cx={136} cy={out ? 160 : 154} rx={9.5} ry={6} fill={BLUSH} opacity={out ? 0.15 : 0.35} />
            <Eyes mood={mood} shades={shades} />
            {wearsShades && eyesClosed && <Shades perched />}
            {wearsShades && out && <BrokenShades />}
            <Mouth mood={mood} />
          </>
        )}
      </g>
      {!locked && big && !out && (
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
