export type PlantStage = 'dead' | 'wilting' | 'seedling' | 'young' | 'growing' | 'thriving' | 'blooming' | 'perfect';
export type Season = 'spring' | 'summer' | 'fall' | 'winter';

interface PlantProps {
  stage: PlantStage;
  season: Season;
  health: number;
}

const SEASON_LEAF: Record<Season, string> = {
  spring: '#5ab868',
  summer: '#2d8a4e',
  fall:   '#b85a2a',
  winter: '#7aab87',
};
const SEASON_LEAF_LIGHT: Record<Season, string> = {
  spring: '#8fd49d',
  summer: '#4fbb77',
  fall:   '#e07b3a',
  winter: '#a5c9b0',
};
const SEASON_FLOWER: Record<Season, string> = {
  spring: '#f9a8d4',
  summer: '#fde68a',
  fall:   '#fbbf24',
  winter: '#c7d2fe',
};
const SEASON_FLOWER_CENTER: Record<Season, string> = {
  spring: '#f472b6',
  summer: '#f59e0b',
  fall:   '#d97706',
  winter: '#818cf8',
};

function Pot() {
  return (
    <g>
      {/* shadow */}
      <ellipse cx="100" cy="274" rx="48" ry="6" fill="rgba(0,0,0,0.08)" />
      {/* pot body */}
      <path d="M 52 210 L 42 268 L 158 268 L 148 210 Z" fill="#c97c5a" />
      {/* pot body highlight */}
      <path d="M 80 210 L 74 268 L 80 268 L 88 210 Z" fill="rgba(255,255,255,0.12)" />
      {/* pot rim */}
      <rect x="44" y="203" width="112" height="14" rx="4" fill="#b5673e" />
      {/* soil */}
      <ellipse cx="100" cy="210" rx="52" ry="9" fill="#5c3d2e" />
      {/* soil highlight */}
      <ellipse cx="90" cy="208" rx="22" ry="4" fill="rgba(255,255,255,0.07)" />
    </g>
  );
}

interface LeafProps {
  cx: number; cy: number;
  rx: number; ry: number;
  angle: number;
  color: string;
  lighter: string;
  droop?: boolean;
}
function Leaf({ cx, cy, rx, ry, angle, color, lighter, droop }: LeafProps) {
  const droopExtra = droop ? 30 : 0;
  return (
    <g transform={`rotate(${angle + droopExtra} ${cx} ${cy})`}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} />
      <ellipse cx={cx - rx * 0.15} cy={cy} rx={rx * 0.45} ry={ry * 0.35} fill={lighter} opacity="0.5" />
    </g>
  );
}

interface FlowerProps { cx: number; cy: number; r: number; color: string; center: string; delay?: number; }
function Flower({ cx, cy, r, color, center, delay = 0 }: FlowerProps) {
  const petals = 6;
  return (
    <g style={{ animationDelay: `${delay}s` }} className="sparkle-float">
      {Array.from({ length: petals }).map((_, i) => {
        const angle = (i / petals) * Math.PI * 2;
        const px = cx + Math.cos(angle) * r * 1.0;
        const py = cy + Math.sin(angle) * r * 1.0;
        return <ellipse key={i} cx={px} cy={py} rx={r * 0.55} ry={r * 0.38} fill={color}
          transform={`rotate(${(i / petals) * 360} ${px} ${py})`} />;
      })}
      <circle cx={cx} cy={cy} r={r * 0.42} fill={center} />
    </g>
  );
}

interface StemProps { fromY: number; toY: number; color: string; curved?: boolean; droop?: boolean; }
function Stem({ fromY, toY, color, droop }: StemProps) {
  const h = fromY - toY;
  const cp1x = droop ? 110 : 95;
  const cp2x = droop ? 115 : 105;
  return (
    <path
      d={`M 100 ${fromY} C ${cp1x} ${fromY - h * 0.3}, ${cp2x} ${fromY - h * 0.6}, 100 ${toY}`}
      stroke={color} strokeWidth="5" strokeLinecap="round" fill="none"
    />
  );
}

interface SparkleProps { cx: number; cy: number; size: number; color: string; delay: number; }
function Sparkle({ cx, cy, size, color, delay }: SparkleProps) {
  return (
    <g className="sparkle-float" style={{ animationDelay: `${delay}s` }}>
      <path
        d={`M ${cx} ${cy - size} L ${cx + size * 0.25} ${cy - size * 0.25} L ${cx + size} ${cy} L ${cx + size * 0.25} ${cy + size * 0.25} L ${cx} ${cy + size} L ${cx - size * 0.25} ${cy + size * 0.25} L ${cx - size} ${cy} L ${cx - size * 0.25} ${cy - size * 0.25} Z`}
        fill={color}
        opacity="0.85"
      />
    </g>
  );
}

export function Plant({ stage, season, health: _health }: PlantProps) {
  const leaf    = SEASON_LEAF[season];
  const lighter = SEASON_LEAF_LIGHT[season];
  const deadLeaf = '#a08060';
  const deadStem = '#8d6a4a';
  const stemGreen = season === 'fall' ? '#7a6040' : season === 'winter' ? '#5a7a60' : '#3d8b58';
  const flowerColor = SEASON_FLOWER[season];
  const flowerCenter = SEASON_FLOWER_CENTER[season];

  const isDead    = stage === 'dead';
  const isWilting = stage === 'wilting';
  const isSeedling = stage === 'seedling';
  const isYoung   = stage === 'young';
  const isGrowing = stage === 'growing';
  const isThriving = stage === 'thriving';
  const isBlooming = stage === 'blooming';
  const isPerfect  = stage === 'perfect';

  const wrapClass =
    isDead    ? 'plant-dead'    :
    isWilting ? 'plant-droop'   :
    isBlooming || isYoung ? 'plant-sway'    :
    isThriving || isGrowing ? 'plant-sway'  :
    isPerfect  ? 'plant-bloom'  : '';

  return (
    <svg viewBox="0 0 200 290" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <Pot />

      {/* === DEAD === */}
      {isDead && (
        <g className={wrapClass}>
          <Stem fromY={210} toY={185} color={deadStem} droop />
          <Leaf cx={88} cy={200} rx={18} ry={6} angle={60} color={deadLeaf} lighter="#c4a880" droop />
          <Leaf cx={112} cy={200} rx={18} ry={6} angle={-60} color={deadLeaf} lighter="#c4a880" droop />
          {/* wilted flower */}
          <ellipse cx={96} cy={182} rx={6} ry={4} fill={deadLeaf} opacity="0.6" transform="rotate(-20 96 182)" />
          <ellipse cx={104} cy={182} rx={6} ry={4} fill={deadLeaf} opacity="0.6" transform="rotate(20 104 182)" />
          <circle cx={100} cy={180} r={4} fill="#a08060" />
        </g>
      )}

      {/* === WILTING === */}
      {isWilting && (
        <g className={wrapClass}>
          <Stem fromY={210} toY={162} color={stemGreen} droop />
          <Leaf cx={80} cy={195} rx={20} ry={7} angle={55} color={leaf} lighter={lighter} droop />
          <Leaf cx={120} cy={195} rx={20} ry={7} angle={-55} color={leaf} lighter={lighter} droop />
          <Leaf cx={82} cy={175} rx={18} ry={6} angle={50} color={leaf} lighter={lighter} droop />
          <Leaf cx={118} cy={175} rx={18} ry={6} angle={-50} color={leaf} lighter={lighter} droop />
        </g>
      )}

      {/* === SEEDLING === */}
      {isSeedling && (
        <g>
          <Stem fromY={210} toY={192} color={stemGreen} />
          <Leaf cx={88} cy={199} rx={14} ry={5} angle={-45} color={leaf} lighter={lighter} />
          <Leaf cx={112} cy={199} rx={14} ry={5} angle={45} color={leaf} lighter={lighter} />
        </g>
      )}

      {/* === YOUNG === */}
      {isYoung && (
        <g className="plant-sway">
          <Stem fromY={210} toY={170} color={stemGreen} />
          <Leaf cx={84} cy={200} rx={20} ry={7} angle={-40} color={leaf} lighter={lighter} />
          <Leaf cx={116} cy={200} rx={20} ry={7} angle={40} color={leaf} lighter={lighter} />
          <Leaf cx={82} cy={182} rx={18} ry={6} angle={-35} color={leaf} lighter={lighter} />
          <Leaf cx={118} cy={182} rx={18} ry={6} angle={35} color={leaf} lighter={lighter} />
        </g>
      )}

      {/* === GROWING === */}
      {isGrowing && (
        <g className="plant-sway">
          <Stem fromY={210} toY={138} color={stemGreen} />
          <Leaf cx={82} cy={200} rx={22} ry={8} angle={-40} color={leaf} lighter={lighter} />
          <Leaf cx={118} cy={200} rx={22} ry={8} angle={40} color={leaf} lighter={lighter} />
          <Leaf cx={78} cy={178} rx={20} ry={7} angle={-38} color={leaf} lighter={lighter} />
          <Leaf cx={122} cy={178} rx={20} ry={7} angle={38} color={leaf} lighter={lighter} />
          <Leaf cx={80} cy={155} rx={18} ry={6} angle={-32} color={leaf} lighter={lighter} />
          <Leaf cx={120} cy={155} rx={18} ry={6} angle={32} color={leaf} lighter={lighter} />
        </g>
      )}

      {/* === THRIVING === */}
      {isThriving && (
        <g className="plant-sway">
          <Stem fromY={210} toY={105} color={stemGreen} />
          <Leaf cx={80} cy={200} rx={24} ry={9} angle={-42} color={leaf} lighter={lighter} />
          <Leaf cx={120} cy={200} rx={24} ry={9} angle={42} color={leaf} lighter={lighter} />
          <Leaf cx={76} cy={178} rx={22} ry={8} angle={-38} color={leaf} lighter={lighter} />
          <Leaf cx={124} cy={178} rx={22} ry={8} angle={38} color={leaf} lighter={lighter} />
          <Leaf cx={78} cy={155} rx={20} ry={7} angle={-33} color={leaf} lighter={lighter} />
          <Leaf cx={122} cy={155} rx={20} ry={7} angle={33} color={leaf} lighter={lighter} />
          <Leaf cx={80} cy={130} rx={18} ry={7} angle={-28} color={leaf} lighter={lighter} />
          <Leaf cx={120} cy={130} rx={18} ry={7} angle={28} color={leaf} lighter={lighter} />
        </g>
      )}

      {/* === BLOOMING === */}
      {isBlooming && (
        <g className="plant-sway">
          <Stem fromY={210} toY={78} color={stemGreen} />
          <Leaf cx={78} cy={200} rx={25} ry={9} angle={-43} color={leaf} lighter={lighter} />
          <Leaf cx={122} cy={200} rx={25} ry={9} angle={43} color={leaf} lighter={lighter} />
          <Leaf cx={74} cy={178} rx={23} ry={8} angle={-40} color={leaf} lighter={lighter} />
          <Leaf cx={126} cy={178} rx={23} ry={8} angle={40} color={leaf} lighter={lighter} />
          <Leaf cx={76} cy={155} rx={21} ry={7} angle={-34} color={leaf} lighter={lighter} />
          <Leaf cx={124} cy={155} rx={21} ry={7} angle={34} color={leaf} lighter={lighter} />
          <Leaf cx={78} cy={130} rx={20} ry={7} angle={-28} color={leaf} lighter={lighter} />
          <Leaf cx={122} cy={130} rx={20} ry={7} angle={28} color={leaf} lighter={lighter} />
          <Leaf cx={80} cy={107} rx={18} ry={7} angle={-22} color={leaf} lighter={lighter} />
          <Leaf cx={120} cy={107} rx={18} ry={7} angle={22} color={leaf} lighter={lighter} />
          <Flower cx={100} cy={68} r={13} color={flowerColor} center={flowerCenter} delay={0} />
          <Flower cx={72} cy={88} r={10} color={flowerColor} center={flowerCenter} delay={0.6} />
          <Flower cx={128} cy={90} r={10} color={flowerColor} center={flowerCenter} delay={1.2} />
        </g>
      )}

      {/* === PERFECT === */}
      {isPerfect && (
        <g className="plant-bloom">
          <Stem fromY={210} toY={68} color={stemGreen} />
          <Leaf cx={76} cy={200} rx={26} ry={9} angle={-44} color={leaf} lighter={lighter} />
          <Leaf cx={124} cy={200} rx={26} ry={9} angle={44} color={leaf} lighter={lighter} />
          <Leaf cx={72} cy={178} rx={24} ry={8} angle={-41} color={leaf} lighter={lighter} />
          <Leaf cx={128} cy={178} rx={24} ry={8} angle={41} color={leaf} lighter={lighter} />
          <Leaf cx={74} cy={155} rx={22} ry={8} angle={-35} color={leaf} lighter={lighter} />
          <Leaf cx={126} cy={155} rx={22} ry={8} angle={35} color={leaf} lighter={lighter} />
          <Leaf cx={76} cy={132} rx={21} ry={7} angle={-29} color={leaf} lighter={lighter} />
          <Leaf cx={124} cy={132} rx={21} ry={7} angle={29} color={leaf} lighter={lighter} />
          <Leaf cx={78} cy={108} rx={19} ry={7} angle={-22} color={leaf} lighter={lighter} />
          <Leaf cx={122} cy={108} rx={19} ry={7} angle={22} color={leaf} lighter={lighter} />
          {/* big center flower */}
          <Flower cx={100} cy={54} r={16} color={flowerColor} center={flowerCenter} delay={0} />
          <Flower cx={68} cy={76} r={12} color={flowerColor} center={flowerCenter} delay={0.5} />
          <Flower cx={132} cy={76} r={12} color={flowerColor} center={flowerCenter} delay={1.0} />
          <Flower cx={80} cy={96} r={10} color={flowerColor} center={flowerCenter} delay={1.4} />
          <Flower cx={120} cy={96} r={10} color={flowerColor} center={flowerCenter} delay={1.8} />
          {/* sparkles */}
          <Sparkle cx={48} cy={55} size={6} color={flowerColor} delay={0} />
          <Sparkle cx={152} cy={60} size={5} color={flowerCenter} delay={0.4} />
          <Sparkle cx={36} cy={90} size={4} color={flowerColor} delay={0.8} />
          <Sparkle cx={162} cy={95} size={5} color={flowerCenter} delay={1.2} />
          <Sparkle cx={58} cy={35} size={4} color={flowerColor} delay={0.3} />
          <Sparkle cx={145} cy={40} size={4} color={flowerCenter} delay={0.7} />
        </g>
      )}
    </svg>
  );
}
