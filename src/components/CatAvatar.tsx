import React from 'react';
import type { CatSpecies } from '../types';
import { ITEM_BY_ID } from '../data/items';

interface CatAvatarProps {
  cat: CatSpecies;
  size?: number;
  mood?: 'idle' | 'happy' | 'oops' | 'sleepy';
  locked?: boolean;
  equippedItemId?: string;
  equippedToyId?: string;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Richly illustrated, animated inline SVG feline character.
 * Supports all 36 cat species with distinct fur patterns, ear styles, tails, accessories,
 * blinking eyes, wagging tails, twitching ears, and joyful jump/wiggle reactions.
 */
export const CatAvatar: React.FC<CatAvatarProps> = ({
  cat,
  size = 116,
  mood = 'idle',
  locked = false,
  equippedItemId,
  equippedToyId,
  interactive = false,
  onClick,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const equipped = equippedItemId ? ITEM_BY_ID[equippedItemId] : undefined;
  const equippedToy = equippedToyId ? ITEM_BY_ID[equippedToyId] : undefined;
  const hasCustomWearable = Boolean(equippedItemId && equippedItemId.startsWith('acc-'));

  const animClass =
    mood === 'happy'
      ? 'anim-cat-jump'
      : mood === 'oops'
        ? 'anim-cat-wiggle'
        : locked
          ? ''
          : 'anim-cat-breathe';

  const bodyClipId = `cat-body-clip-${uid}`;
  const headClipId = `cat-head-clip-${uid}`;
  const rainbowId = `cat-rainbow-${uid}`;
  const galaxyId = `cat-galaxy-${uid}`;

  const renderTail = () => {
    const stroke = cat.pattern === 'rainbow' ? `url(#${rainbowId})` : cat.furPrimary;
    const tipColor = cat.pattern === 'pointed' || cat.pattern === 'tabby' ? cat.furSecondary : cat.furSecondary;

    switch (cat.tailStyle) {
      case 'fluffy':
        return (
          <g className={locked ? '' : 'anim-cat-tail'}>
            <path
              d="M84 96 C106 94, 114 70, 102 58 C95 52, 87 60, 90 70 C92 78, 86 84, 80 86 Z"
              fill={stroke}
              stroke="#463136"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M98 61 C104 64, 106 72, 101 77" stroke={tipColor} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5" />
          </g>
        );
      case 'bob':
        return (
          <g className={locked ? '' : 'anim-cat-tail'}>
            <circle cx="88" cy="89" r="9.5" fill={stroke} stroke="#463136" strokeWidth="2.8" />
          </g>
        );
      case 'long':
        return (
          <g className={locked ? '' : 'anim-cat-tail'}>
            <path
              d="M80 94 C104 94, 114 68, 106 48 C104 43, 98 44, 98 49 C100 66, 94 82, 78 86"
              fill="none"
              stroke="#463136"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M80 94 C104 94, 114 68, 106 48 C104 43, 98 44, 98 49 C100 66, 94 82, 78 86"
              fill="none"
              stroke={stroke}
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>
        );
      case 'curl':
        return (
          <g className={locked ? '' : 'anim-cat-tail'}>
            <path
              d="M81 94 C104 96, 114 80, 106 68 C100 60, 90 66, 95 73"
              fill="none"
              stroke="#463136"
              strokeWidth="12.5"
              strokeLinecap="round"
            />
            <path
              d="M81 94 C104 96, 114 80, 106 68 C100 60, 90 66, 95 73"
              fill="none"
              stroke={stroke}
              strokeWidth="7.5"
              strokeLinecap="round"
            />
          </g>
        );
      default:
        return (
          <g className={locked ? '' : 'anim-cat-tail'}>
            <path
              d="M80 94 C102 92, 109 73, 101 60"
              fill="none"
              stroke="#463136"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M80 94 C102 92, 109 73, 101 60"
              fill="none"
              stroke={stroke}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="101" cy="60" r="3.6" fill={tipColor} opacity="0.7" />
          </g>
        );
    }
  };

  const renderEars = () => {
    const earFill = cat.pattern === 'pointed' || cat.pattern === 'panda' ? cat.furSecondary : cat.furPrimary;
    const leftEar = () => {
      if (cat.earStyle === 'folded') {
        return (
          <g className={locked ? '' : 'anim-cat-ear'}>
            <path d="M29 44 C26 30, 39 24, 46 34 C40 38, 34 42, 29 44 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M33 41 C32 34, 38 32, 42 35" fill={cat.earInner} opacity="0.85" />
          </g>
        );
      }
      if (cat.earStyle === 'round') {
        return (
          <g className={locked ? '' : 'anim-cat-ear'}>
            <circle cx="36" cy="31" r="11.5" fill={earFill} stroke="#463136" strokeWidth="2.8" />
            <circle cx="36" cy="32" r="6" fill={cat.earInner} />
          </g>
        );
      }
      if (cat.earStyle === 'big') {
        return (
          <g className={locked ? '' : 'anim-cat-ear'}>
            <path d="M27 46 L23 12 L49 30 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M30 41 L28 21 L44 33 Z" fill={cat.earInner} />
          </g>
        );
      }
      if (cat.earStyle === 'tufted') {
        return (
          <g className={locked ? '' : 'anim-cat-ear'}>
            <path d="M28 45 L26 16 L47 30 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M25 17 L21 10 L30 14 Z" fill={cat.furSecondary} stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M31 40 L29 24 L43 32 Z" fill={cat.earInner} />
          </g>
        );
      }
      return (
        <g className={locked ? '' : 'anim-cat-ear'}>
          <path d="M29 45 L29 19 L49 32 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M33 41 L33 26 L44 34 Z" fill={cat.earInner} />
        </g>
      );
    };

    const rightEar = () => {
      if (cat.earStyle === 'folded') {
        return (
          <g>
            <path d="M91 44 C94 30, 81 24, 74 34 C80 38, 86 42, 91 44 Z" fill={cat.pattern === 'calico' ? '#46383B' : earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M87 41 C88 34, 82 32, 78 35" fill={cat.earInner} opacity="0.85" />
          </g>
        );
      }
      if (cat.earStyle === 'round') {
        return (
          <g>
            <circle cx="84" cy="31" r="11.5" fill={cat.pattern === 'calico' ? '#46383B' : earFill} stroke="#463136" strokeWidth="2.8" />
            <circle cx="84" cy="32" r="6" fill={cat.earInner} />
          </g>
        );
      }
      if (cat.earStyle === 'big') {
        return (
          <g>
            <path d="M93 46 L97 12 L71 30 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M90 41 L92 21 L76 33 Z" fill={cat.earInner} />
          </g>
        );
      }
      if (cat.earStyle === 'tufted') {
        return (
          <g>
            <path d="M92 45 L94 16 L73 30 Z" fill={earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M95 17 L99 10 L90 14 Z" fill={cat.furSecondary} stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M89 40 L91 24 L77 32 Z" fill={cat.earInner} />
          </g>
        );
      }
      return (
        <g>
          <path d="M91 45 L91 19 L71 32 Z" fill={cat.pattern === 'calico' ? '#46383B' : earFill} stroke="#463136" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M87 41 L87 26 L76 34 Z" fill={cat.earInner} />
        </g>
      );
    };

    return (
      <>
        {leftEar()}
        {rightEar()}
      </>
    );
  };

  const renderHeadPattern = () => {
    switch (cat.pattern) {
      case 'tabby':
        return (
          <g fill={cat.furSecondary} opacity="0.82">
            <path d="M52 27 L55 38 L58 27 Z" />
            <path d="M59 26 L60 40 L62 26 Z" />
            <path d="M64 27 L67 38 L69 27 Z" />
            <path d="M26 50 L36 52 L26 55 Z" />
            <path d="M94 50 L84 52 L94 55 Z" />
          </g>
        );
      case 'calico':
        return (
          <g>
            <ellipse cx="38" cy="36" rx="18" ry="15" fill={cat.furSecondary} opacity="0.9" />
            <ellipse cx="83" cy="37" rx="16" ry="14" fill="#473A3D" opacity="0.92" />
          </g>
        );
      case 'pointed':
        return (
          <ellipse cx="60" cy="56" rx="22" ry="17" fill={cat.furSecondary} opacity="0.8" />
        );
      case 'tuxedo':
        return (
          <path d="M60 46 L42 78 L78 78 Z" fill={cat.bellyColor} opacity="0.95" />
        );
      case 'panda':
        return (
          <g fill={cat.furSecondary} opacity="0.9">
            <ellipse cx="45" cy="52" rx="11" ry="9" />
            <ellipse cx="75" cy="52" rx="11" ry="9" />
            <circle cx="88" cy="35" r="10" />
          </g>
        );
      case 'bicolor':
        return (
          <g fill={cat.furSecondary} opacity="0.9">
            <path d="M24 24 H60 Q56 46 32 48 Z" />
            <path d="M96 24 H60 Q64 46 88 48 Z" />
          </g>
        );
      case 'spotted':
        return (
          <g fill={cat.furSecondary} opacity="0.7">
            <circle cx="43" cy="36" r="4" />
            <circle cx="62" cy="33" r="3.2" />
            <circle cx="78" cy="38" r="4.5" />
            <circle cx="34" cy="48" r="3.2" />
            <circle cx="86" cy="49" r="3.2" />
          </g>
        );
      case 'sakura':
        return (
          <g opacity="0.9">
            <circle cx="41" cy="37" r="4" fill="#FF98B3" />
            <circle cx="79" cy="39" r="3.5" fill="#FFFFFF" />
            <circle cx="60" cy="34" r="3" fill="#FF7CA0" />
          </g>
        );
      case 'galaxy':
        return (
          <g>
            <circle cx="41" cy="36" r="2.2" fill="#FFF2A8" opacity="0.95" />
            <circle cx="62" cy="32" r="1.8" fill="#FFFFFF" opacity="0.9" />
            <circle cx="79" cy="38" r="2.4" fill="#FFD1EC" opacity="0.9" />
            <circle cx="34" cy="49" r="1.6" fill="#A6F6FF" opacity="0.85" />
          </g>
        );
      case 'marble':
        return (
          <g fill={cat.furSecondary} opacity="0.45">
            <path d="M34 32 Q50 42 46 54 Q30 50 34 32 Z" />
            <path d="M84 30 Q70 40 76 52 Q92 48 84 30 Z" />
          </g>
        );
      case 'check':
        return (
          <g fill={cat.furSecondary} opacity="0.28">
            <rect x="34" y="26" width="12" height="10" rx="2" />
            <rect x="54" y="26" width="12" height="10" rx="2" />
            <rect x="74" y="26" width="12" height="10" rx="2" />
            <rect x="44" y="36" width="12" height="9" rx="2" />
            <rect x="64" y="36" width="12" height="9" rx="2" />
          </g>
        );
      case 'rainbow':
        return (
          <g opacity="0.85">
            <ellipse cx="42" cy="34" rx="8" ry="4" fill="#FF9EB8" />
            <ellipse cx="60" cy="31" rx="9" ry="4" fill="#FFE083" />
            <ellipse cx="78" cy="34" rx="8" ry="4" fill="#8FE0FF" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderEyesAndMouth = () => {
    if (mood === 'happy') {
      return (
        <g>
          {/* Happy smiling arcs ^ ^ */}
          <path d="M40 53 Q46 46 52 53" fill="none" stroke="#3D2B2E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M68 53 Q74 46 80 53" fill="none" stroke="#3D2B2E" strokeWidth="3.2" strokeLinecap="round" />
          {/* Open joyful mouth */}
          <path d="M55 60 Q60 67 65 60 Z" fill="#F26E8A" stroke="#3D2B2E" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      );
    }
    if (mood === 'oops') {
      return (
        <g>
          <path d="M41 49 L49 55 M49 49 L41 55" stroke="#3D2B2E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M71 49 L79 55 M79 49 L71 55" stroke="#3D2B2E" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="60" cy="63" r="3" fill="#F26E8A" stroke="#3D2B2E" strokeWidth="1.8" />
        </g>
      );
    }
    if (mood === 'sleepy') {
      return (
        <g>
          <path d="M41 53 Q46 57 51 53" fill="none" stroke="#3D2B2E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M69 53 Q74 57 79 53" fill="none" stroke="#3D2B2E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M55 60 Q60 64 65 60" fill="none" stroke="#3D2B2E" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g>
        <g className={locked ? '' : 'anim-cat-eye'}>
          <ellipse cx="46" cy="52" rx="5.2" ry="6" fill={cat.eyeColor} />
          <ellipse cx="74" cy="52" rx="5.2" ry="6" fill={cat.eyeColor} />
          <circle cx="44.3" cy="49.7" r="2.1" fill="#FFFFFF" />
          <circle cx="72.3" cy="49.7" r="2.1" fill="#FFFFFF" />
          <circle cx="47.4" cy="54.2" r="1.1" fill="#FFFFFF" opacity="0.7" />
          <circle cx="75.4" cy="54.2" r="1.1" fill="#FFFFFF" opacity="0.7" />
        </g>
        {/* Cute 'w' cat mouth */}
        <path d="M54 60 Q57 63.5 60 60 Q63 63.5 66 60" fill="none" stroke="#463136" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };

  const renderAccessory = () => {
    switch (cat.accessory) {
      case 'bell':
        return (
          <g>
            <path d="M43 72 Q60 79 77 72" fill="none" stroke="#F25C78" strokeWidth="4.8" strokeLinecap="round" />
            <circle cx="60" cy="77" r="5.2" fill="#FFD14C" stroke="#463136" strokeWidth="1.8" />
            <circle cx="60" cy="78" r="1.3" fill="#463136" />
          </g>
        );
      case 'bow':
        return (
          <g transform="translate(60, 74)">
            <path d="M-11 -4 L0 0 L-11 5 Z" fill="#FF7EA0" stroke="#463136" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M11 -4 L0 0 L11 5 Z" fill="#FF7EA0" stroke="#463136" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="0" cy="0.5" r="3" fill="#FFD9E4" stroke="#463136" strokeWidth="1.5" />
          </g>
        );
      case 'scarf':
        return (
          <g>
            <path d="M40 70 Q60 80 80 70 L78 78 Q60 87 42 78 Z" fill="#5B8DEF" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M68 77 L73 91 L65 92 L62 79 Z" fill="#5B8DEF" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        );
      case 'bandana':
        return (
          <g>
            <path d="M42 71 Q60 78 78 71 L60 88 Z" fill="#FF7A59" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        );
      case 'glasses':
        return (
          <g fill="rgba(255,255,255,0.22)" stroke="#554248" strokeWidth="2.2">
            <circle cx="46" cy="52" r="9" />
            <circle cx="74" cy="52" r="9" />
            <path d="M55 52 L65 52" strokeLinecap="round" />
          </g>
        );
      case 'sunglasses':
        return (
          <g>
            <rect x="36" y="45" width="20" height="12" rx="5" fill="#2A2438" stroke="#1E1929" strokeWidth="1.8" />
            <rect x="64" y="45" width="20" height="12" rx="5" fill="#2A2438" stroke="#1E1929" strokeWidth="1.8" />
            <path d="M56 50 L64 50" stroke="#2A2438" strokeWidth="2.4" />
            <path d="M39 48 L45 48" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            <path d="M67 48 L73 48" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          </g>
        );
      case 'crown':
        return (
          <g transform="translate(60, 22)">
            <path d="M-13 6 L-15 -7 L-6 0 L0 -10 L6 0 L15 -7 L13 6 Z" fill="#FFD14C" stroke="#463136" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="0" cy="-2" r="2.2" fill="#F25C78" />
          </g>
        );
      case 'halo':
        return (
          <ellipse cx="60" cy="14" rx="18" ry="5" fill="none" stroke="#FFD14C" strokeWidth="3.5" className="anim-sparkle" />
        );
      case 'flower':
        return (
          <g transform="translate(79, 30)">
            <circle cx="0" cy="-5" r="4.2" fill="#FFA4BD" />
            <circle cx="5" cy="-1" r="4.2" fill="#FFA4BD" />
            <circle cx="3" cy="4.5" r="4.2" fill="#FFA4BD" />
            <circle cx="-3" cy="4.5" r="4.2" fill="#FFA4BD" />
            <circle cx="-5" cy="-1" r="4.2" fill="#FFA4BD" />
            <circle cx="0" cy="0" r="3.4" fill="#FFE066" />
          </g>
        );
      case 'beret':
        return (
          <g>
            <ellipse cx="52" cy="24" rx="18" ry="7.5" transform="rotate(-14 52 24)" fill="#E05C73" stroke="#463136" strokeWidth="2" />
            <circle cx="49" cy="15" r="3" fill="#E05C73" stroke="#463136" strokeWidth="1.8" />
          </g>
        );
      case 'chefhat':
        return (
          <g>
            <circle cx="51" cy="17" r="7.5" fill="#FFFFFF" stroke="#463136" strokeWidth="2" />
            <circle cx="60" cy="14" r="8" fill="#FFFFFF" stroke="#463136" strokeWidth="2" />
            <circle cx="69" cy="17" r="7.5" fill="#FFFFFF" stroke="#463136" strokeWidth="2" />
            <rect x="46" y="19" width="28" height="9" rx="3" fill="#FFFFFF" stroke="#463136" strokeWidth="2" />
          </g>
        );
      case 'strawberry':
        return (
          <g transform="translate(60, 22)">
            <path d="M-7 0 Q0 -8 7 0 Q0 10 -7 0 Z" fill="#F24C6B" stroke="#463136" strokeWidth="1.6" />
            <path d="M-5 -2 L0 -6 L5 -2 Z" fill="#32B27A" />
          </g>
        );
      case 'leaf':
        return (
          <g transform="translate(60, 20)">
            <path d="M0 7 C0 -4, 12 -9, 14 -2 C12 6, 4 7, 0 7 Z" fill="#4BC184" stroke="#463136" strokeWidth="1.8" />
          </g>
        );
      case 'star':
        return (
          <g transform="translate(79, 31)">
            <path d="M0 -8 L2.4 -2.4 L8 -2 L3.7 1.8 L5 7.5 L0 4.3 L-5 7.5 L-3.7 1.8 L-8 -2 L-2.4 -2.4 Z" fill="#FFD14C" stroke="#463136" strokeWidth="1.4" />
          </g>
        );
      case 'heart':
        return (
          <g transform="translate(60, 77)">
            <path d="M0 5 C-8 -1, -8 -7, -3.5 -7 C-1.5 -7, 0 -5, 0 -3.5 C0 -5, 1.5 -7, 3.5 -7 C8 -7, 8 -1, 0 5 Z" fill="#F25C78" stroke="#463136" strokeWidth="1.5" />
          </g>
        );
      case 'wings':
        return (
          <g fill="#FFFFFF" stroke="#B7A3FF" strokeWidth="2.2" opacity="0.96">
            <path d="M35 76 C14 68, 12 88, 30 90 C22 93, 25 99, 38 94 Z" />
            <path d="M85 76 C106 68, 108 88, 90 90 C98 93, 95 99, 82 94 Z" />
          </g>
        );
      case 'boba':
        return (
          <g transform="translate(91, 76)">
            <rect x="-7" y="-5" width="14" height="17" rx="3" fill="#E8BE8C" stroke="#463136" strokeWidth="1.7" />
            <line x1="0" y1="-5" x2="3" y2="-14" stroke="#463136" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-3" cy="8" r="1.6" fill="#463136" />
            <circle cx="1.5" cy="9" r="1.6" fill="#463136" />
            <circle cx="4" cy="6" r="1.5" fill="#463136" />
          </g>
        );
      case 'scroll':
        return (
          <g transform="translate(88, 79) rotate(-15)">
            <rect x="-9" y="-4" width="18" height="8" rx="3" fill="#FFF3D1" stroke="#463136" strokeWidth="1.6" />
            <rect x="-11" y="-5.5" width="3" height="11" rx="1.5" fill="#C97B36" stroke="#463136" strokeWidth="1.3" />
            <rect x="8" y="-5.5" width="3" height="11" rx="1.5" fill="#C97B36" stroke="#463136" strokeWidth="1.3" />
          </g>
        );
      case 'moon':
        return (
          <g transform="translate(60, 14)">
            <path d="M-8 -4 A9 9 0 1 0 8 4 A6.8 6.8 0 1 1 -8 -4 Z" fill="#FFE066" stroke="#463136" strokeWidth="1.6" />
          </g>
        );
      case 'lantern':
        return (
          <g transform="translate(94, 72)">
            <line x1="0" y1="-10" x2="0" y2="-4" stroke="#463136" strokeWidth="1.6" />
            <ellipse cx="0" cy="2" rx="7" ry="6" fill="#FF6B81" stroke="#463136" strokeWidth="1.6" />
            <rect x="-4" y="-5" width="8" height="2.4" fill="#FFD14C" />
            <rect x="-4" y="7" width="8" height="2.4" fill="#FFD14C" />
          </g>
        );
      case 'sparkle':
        return (
          <g className="anim-sparkle" fill="#FFD14C">
            <path d="M90 22 L92 27 L97 29 L92 31 L90 36 L88 31 L83 29 L88 27 Z" />
          </g>
        );
      default:
        return null;
    }
  };

  const bodyFill = cat.pattern === 'rainbow' ? `url(#${rainbowId})` : cat.pattern === 'galaxy' ? `url(#${galaxyId})` : cat.furPrimary;

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={interactive && onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
      aria-label={locked ? '未解鎖貓咪' : `${cat.nameZh} ${cat.nameEn}`}
      className={`relative inline-flex items-center justify-center select-none ${interactive ? 'cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F25C78]/40 rounded-3xl' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className={`${animClass} ${locked ? 'opacity-70 grayscale contrast-75 brightness-50' : 'drop-shadow-sm'}`}
      >
        <defs>
          <clipPath id={headClipId}>
            <ellipse cx="60" cy="50" rx="34" ry="27" />
          </clipPath>
          <clipPath id={bodyClipId}>
            <ellipse cx="60" cy="87" rx="26" ry="22" />
          </clipPath>
          <linearGradient id={rainbowId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFB8D1" />
            <stop offset="35%" stopColor="#FFF0A8" />
            <stop offset="70%" stopColor="#B8F2DF" />
            <stop offset="100%" stopColor="#C4C9FF" />
          </linearGradient>
          <linearGradient id={galaxyId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={cat.furPrimary} />
            <stop offset="100%" stopColor={cat.furSecondary} />
          </linearGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="60" cy="108" rx="30" ry="6.5" fill="rgba(61,43,46,0.1)" />

        {/* Back wings if applicable */}
        {cat.accessory === 'wings' && !hasCustomWearable && renderAccessory()}
        {equippedItemId === 'acc-magic-wings' && !locked && (
          <g fill="#FFFFFF" stroke="#8AB3FF" strokeWidth="2.2" opacity="0.98">
            <path d="M35 76 C10 64, 8 88, 28 92 C18 96, 23 102, 38 95 Z" />
            <path d="M85 76 C110 64, 112 88, 92 92 C102 96, 97 102, 82 95 Z" />
          </g>
        )}

        {/* Tail */}
        {renderTail()}

        {/* Body */}
        <ellipse cx="60" cy="86" rx="25" ry="21.5" fill={bodyFill} stroke="#463136" strokeWidth="2.8" />
        <g clipPath={`url(#${bodyClipId})`}>
          <ellipse cx="60" cy="91" rx="15" ry="16" fill={cat.bellyColor} opacity="0.92" />
          {cat.pattern === 'calico' && (
            <circle cx="43" cy="86" r="10" fill={cat.furSecondary} opacity="0.85" />
          )}
          {cat.pattern === 'spotted' && (
            <>
              <circle cx="42" cy="84" r="4" fill={cat.furSecondary} opacity="0.7" />
              <circle cx="77" cy="88" r="4.5" fill={cat.furSecondary} opacity="0.7" />
            </>
          )}
        </g>

        {/* Paws */}
        <ellipse cx="47" cy="104" rx="7.5" ry="5.5" fill={cat.bellyColor} stroke="#463136" strokeWidth="2.4" />
        <ellipse cx="73" cy="104" rx="7.5" ry="5.5" fill={cat.bellyColor} stroke="#463136" strokeWidth="2.4" />

        {/* Ears */}
        {renderEars()}

        {/* Head */}
        <ellipse cx="60" cy="50" rx="34" ry="27" fill={bodyFill} stroke="#463136" strokeWidth="2.8" />
        <g clipPath={`url(#${headClipId})`}>{renderHeadPattern()}</g>

        {/* Re-stroke head outline cleanly */}
        <ellipse cx="60" cy="50" rx="34" ry="27" fill="none" stroke="#463136" strokeWidth="2.8" />

        {/* Cheek blush */}
        <ellipse cx="37" cy="59" rx="6" ry="3.6" fill={cat.blushColor} opacity={mood === 'happy' ? 0.95 : 0.65} />
        <ellipse cx="83" cy="59" rx="6" ry="3.6" fill={cat.blushColor} opacity={mood === 'happy' ? 0.95 : 0.65} />

        {/* Whiskers */}
        <g stroke="#463136" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
          <line x1="20" y1="53" x2="31" y2="55" />
          <line x1="19" y1="59" x2="31" y2="59" />
          <line x1="89" y1="55" x2="100" y2="53" />
          <line x1="89" y1="59" x2="101" y2="59" />
        </g>

        {/* Eyes & Mouth */}
        {renderEyesAndMouth()}

        {/* Cute nose */}
        <ellipse cx="60" cy="56.5" rx="3.2" ry="2.2" fill={cat.noseColor} />

        {/* Base Accessory (skip wings since already behind body) */}
        {cat.accessory !== 'wings' && !hasCustomWearable && renderAccessory()}

        {/* Unlocked Custom Wearable Accessories rendered directly on the cat! */}
        {!locked && equippedItemId === 'acc-polka-bow' && (
          <g transform="translate(60, 74)">
            <path d="M-13 -5 L0 0 L-13 6 Z" fill="#F25C78" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M13 -5 L0 0 L13 6 Z" fill="#F25C78" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="-7" cy="0" r="1.6" fill="#FFFFFF" />
            <circle cx="7" cy="0" r="1.6" fill="#FFFFFF" />
            <circle cx="0" cy="0.5" r="3.4" fill="#FFD1DC" stroke="#463136" strokeWidth="1.6" />
          </g>
        )}
        {!locked && equippedItemId === 'acc-cozy-scarf' && (
          <g>
            <path d="M37 69 Q60 80 83 69 L81 79 Q60 88 39 79 Z" fill="#E84B68" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M46 73 L46 81 M56 75 L56 83 M66 75 L66 83 M75 73 L75 81" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
            <path d="M68 77 L74 93 L64 94 L61 79 Z" fill="#E84B68" stroke="#463136" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M65 86 L72 86" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          </g>
        )}
        {!locked && equippedItemId === 'acc-detective-beret' && (
          <g>
            <ellipse cx="55" cy="23" rx="22" ry="8.5" transform="rotate(-11 55 23)" fill="#9E74F5" stroke="#463136" strokeWidth="2" />
            <circle cx="52" cy="14" r="3.2" fill="#9E74F5" stroke="#463136" strokeWidth="1.8" />
          </g>
        )}
        {!locked && equippedItemId === 'acc-cool-shades' && (
          <g>
            <rect x="35" y="44" width="21" height="13" rx="6" fill="#3D5AFE" stroke="#463136" strokeWidth="1.8" />
            <rect x="64" y="44" width="21" height="13" rx="6" fill="#F25C78" stroke="#463136" strokeWidth="1.8" />
            <path d="M56 50 L64 50" stroke="#463136" strokeWidth="2.4" />
            <path d="M39 48 L46 48" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d="M68 48 L75 48" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </g>
        )}
        {!locked && equippedItemId === 'acc-pearl-necklace' && (
          <g fill="#FFFFFF" stroke="#B7A3C8" strokeWidth="1.2">
            {[42, 48, 54, 60, 66, 72, 78].map((cx, i) => (
              <circle key={cx} cx={cx} cy={72 + Math.sin((i / 6) * Math.PI) * 7} r={i === 3 ? 4.2 : 3.2} />
            ))}
          </g>
        )}
        {!locked && equippedItemId === 'acc-sakura-wreath' && (
          <g>
            <path d="M34 31 Q60 22 86 31" fill="none" stroke="#53B878" strokeWidth="3" strokeLinecap="round" />
            {[
              { x: 40, y: 29 },
              { x: 52, y: 25 },
              { x: 65, y: 24.5 },
              { x: 78, y: 28 },
            ].map((pt, i) => (
              <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle cx="0" cy="-3.5" r="3" fill="#FFA8C0" />
                <circle cx="3.5" cy="0" r="3" fill="#FFC0D2" />
                <circle cx="-3.5" cy="0" r="3" fill="#FFC0D2" />
                <circle cx="0" cy="3.5" r="3" fill="#FFA8C0" />
                <circle cx="0" cy="0" r="2.2" fill="#FFE066" />
              </g>
            ))}
          </g>
        )}
        {!locked && equippedItemId === 'acc-gold-crown' && (
          <g transform="translate(60, 20)">
            <path d="M-16 8 L-18 -8 L-7 0 L0 -12 L7 0 L18 -8 L16 8 Z" fill="#FFD14C" stroke="#463136" strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="0" cy="-1" r="2.8" fill="#F25C78" />
            <circle cx="-10" cy="2" r="2" fill="#4D88F7" />
            <circle cx="10" cy="2" r="2" fill="#18A87A" />
          </g>
        )}

        {/* Happy sparkle pops */}
        {mood === 'happy' && !locked && (
          <g fill="#FFD14C">
            <path d="M18 22 L20 27 L25 29 L20 31 L18 36 L16 31 L11 29 L16 27 Z" />
            <path d="M102 18 L104 23 L109 25 L104 27 L102 32 L100 27 L95 25 L100 23 Z" />
            <circle cx="96" cy="40" r="2.6" fill="#FF7EA0" />
            <circle cx="24" cy="40" r="2.2" fill="#5ED1A4" />
          </g>
        )}
      </svg>

      {locked && (
        <span className="absolute inset-0 flex items-center justify-center text-white font-display font-bold text-2xl drop-shadow">
          ?
        </span>
      )}

      {!locked && equipped && !hasCustomWearable && (
        <span
          className="absolute -bottom-1 -right-0.5 text-lg drop-shadow-sm bg-white/95 rounded-full w-7 h-7 flex items-center justify-center border border-[#F4DFD0]"
          title={`已裝備：${equipped.nameZh}`}
        >
          {equipped.icon}
        </span>
      )}

      {!locked && equippedToy && (
        <span
          className="absolute -bottom-1 -left-1 text-lg drop-shadow-sm bg-white/95 rounded-full w-7 h-7 flex items-center justify-center border border-[#F4DFD0]"
          title={`最愛玩具：${equippedToy.nameZh}`}
        >
          {equippedToy.icon}
        </span>
      )}
    </div>
  );
};
