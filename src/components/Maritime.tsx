import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { palette } from './styles';

// Keep decoration out of the screen reader and touch trees.
const decorative = {
  pointerEvents: 'none', accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants',
} as const;

export const Storm = memo(function Storm() {
  return (
    <View {...decorative} style={StyleSheet.absoluteFill}>
      <Svg width="100%" height={310} viewBox="0 0 400 310" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="sky" cx="54%" cy="31%" rx="78%" ry="52%">
            <Stop stopColor="#527989" />
            <Stop offset="52%" stopColor="#213f52" />
            <Stop offset="1" stopColor="#0a1725" />
          </RadialGradient>
          <LinearGradient id="mist" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop stopColor={palette.night} stopOpacity="0" />
            <Stop offset="1" stopColor={palette.night} />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="310" fill="url(#sky)" />
        <Path fill="#0a1c2b" opacity={0.6} d="M0 0H400V27L370 22 302 35 338 34 262 51 314 45 400 40V58L327 62 277 72 378 67 400 64V0H0V54L55 52 149 36 81 42 170 20 77 31 0 27Z" />
        <Path fill="#8ab2bc" opacity={0.2} d="M0 92L96 68 150 67 74 79 115 76 0 100ZM400 63L298 83 236 83 345 69Z" />
        <Path fill="#122736" d="M400 48L367 60 351 84 341 80 328 92 313 95 299 108 272 116H400ZM0 78L36 94 45 90 83 112 133 122H0Z" />
        <G fill="#091824" transform="translate(33 52) rotate(-7 35 55)">
          <Path d="M0 50L24 57 61 56 76 50 64 65 20 67ZM33 1H35V58H33ZM55 16H57V58H55ZM34 2L12 0 18 4 10 7 34 6Z" />
          <Path d="M16 13H49Q42 23 48 30L12 26Q19 21 16 13ZM11 30L48 33Q42 43 46 53L5 47Q14 40 11 30ZM51 23L65 26 72 47 51 51Q57 39 51 23Z" />
        </G>
        <Path fill="#102937" d="M0 110L38 120 73 112 127 121 169 110 232 120 272 113 309 117 369 102 400 111V310H0Z" />
        <Path fill="#071825" d="M0 120Q41 141 91 125L79 131Q128 117 185 138L164 128 258 134 312 122 296 130 400 116V310H0Z" />
        <Path fill="#83b6bc" opacity={0.48} d="M0 115L58 124 23 122 56 132 0 119ZM400 110L337 119 356 119 308 132 380 118 359 119ZM0 154L70 135 47 147 116 141 39 153 49 146ZM400 134L284 158 344 150 325 157 400 143Z" />
        <Path stroke="#abd2d3" opacity={0.13} strokeWidth={0.7}
          d={Array.from({ length: 100 }, (_, i) =>
            `M${(i * 137) % 430} ${(i * i * 7) % 166}l-9 17`).join('')} />
        <Rect y="84" width="400" height="226" fill="url(#mist)" />
      </Svg>
    </View>
  );
});

export const Deck = memo(function Deck() {
  return (
    <View {...decorative} style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 360 144" preserveAspectRatio="none">
        <Rect width="360" height="144" fill="#231e1c" />
        <Path stroke="#090f14" strokeWidth={3} d="M0 36H360M0 72H360M0 108H360M97 0V36M252 36V72M144 72V108M284 108V144" />
        <Path stroke="#665041" opacity={0.65}
          d="M0 38H360M0 74H360M0 110H360M0 6Q65 3 94 9M104 10Q214 1 360 9M0 46L86 43M10 99L179 95M0 136Q90 132 184 139T360 136M32 131H200M291 122L360 120" />
        <Path stroke="#a38c66" strokeLinecap="round" strokeWidth={3}
          d="M8 6h.1M352 6h.1M8 138h.1M352 138h.1" />
      </Svg>
    </View>
  );
});

export function Crest({ color = palette.gold }: { color?: string }) {
  return (
    <View {...decorative} style={{ alignSelf: 'center' }}>
      <Svg width={178} height={86} viewBox="0 0 178 86">
        <Circle cx={89} cy={42} r={37} fill="#091b28" stroke={color} strokeWidth={1.4} />
        <Circle cx={89} cy={42} r={33} stroke={color} strokeOpacity={0.45} fill="none" />
        <G fill={color}>
          <Path d="M89 0L94 6 89 12 84 6ZM89 85L85 79 89 73 93 79Z" />
          {[false, true].map(mirror => (
            <G key={String(mirror)} transform={mirror ? 'translate(178 0) scale(-1 1)' : undefined}>
              <Path d="M0 42L40 41 45 37 50 42 45 47 40 43ZM89 15Q71 21 77 35L74 42 84 49 89 57Z" />
              <Path d="M77 37L86 40 85 44 80 42Z" fill="#06101b" />
              <Path d="M80 43C63 43 76 23 66 29 58 34 68 42 68 36 67 39 63 34 67 33 71 34 61 48 78 48ZM86 48C78 58 62 45 64 55 66 64 76 58 70 55 73 60 65 58 68 54 73 52 82 64 88 51ZM89 47C82 52 91 68 77 62 81 71 87 66 89 60Z" />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
}

// One compact drawing per chest. Only the metal finish changes on selection.
export const Coffer = memo(function Coffer({ active }: { active: boolean }) {
  const metal = active ? '#edbe70' : '#899799';
  return (
    <View {...decorative}>
      <Svg width={58} height={46} viewBox="0 0 64 50">
        <Path fill="#050e16" d="M1 22Q1 5 13 4L51 2Q63 3 63 20L61 45 7 49 2 45Z" />
        <Path fill="#75452f" d="M4 20Q4 7 14 7L49 5Q60 5 60 18L58 42 7 46Z" />
        <Path fill="#a56a3c" d="M6 13Q8 7 15 7L50 5 56 9ZM7 26L49 24 52 29 7 32Z" />
        <Path fill="#361f1c" d="M51 7L60 16 58 42 51 43ZM5 16L51 13 5 18ZM5 33L52 30 52 32 5 35ZM6 38L46 36 6 40Z" />
        <Path fill={metal} d="M3 19L53 16 60 18 60 22 53 21 4 24ZM6 42L58 39 58 43 6 46ZM8 43L6 21Q5 9 12 6H17Q10 10 12 20L14 44ZM44 41L44 18Q44 8 39 5H45Q51 7 50 18L50 41Z" />
        <Path fill="#121e27" d="M20 17L36 16V29L29 33 21 30Z" />
        <Path fill={metal} d="M22 18L34 17V28L29 31 23 29Z" />
        <Path fill="#18212a" d="M27 24A2.4 2.4 0 1 1 30 24L31 27H26Z" />
        <Path stroke="#fff0bb" strokeWidth={1.4} d="M7 19L18 18M37 17L49 16M24 19L32 18M10 10L14 7" />
        <Path stroke="#3d3025" strokeWidth={2.5} strokeLinecap="round" d="M10 21h.1M47 19h.1M11 43h.1M47 41h.1" />
      </Svg>
    </View>
  );
});
