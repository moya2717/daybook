// The mood faces: one character, ten moods, drawn here as plain shapes so they're sharp at any size.
// Each mood is a skin color, a band color, a haircut, and whatever sits behind, on and over the face.
// Two moods live in the body too, so they get one.
const INK = '#17131f', WHITE = '#fff'

const line = (d, w = 6, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const shape = (d, fill = INK, w = 0) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`
const dot = (x, y, r, fill = INK, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${fill}"/>`
const both = draw => draw(74) + draw(126)

const HAIR = {
  up: 'M40 104 L28 68 L48 72 L38 34 L68 48 L74 8 L98 38 L122 4 L130 42 L162 26 L154 66 L174 62 L160 104 L150 86 L138 94 L128 78 L114 92 L100 76 L86 92 L72 78 L62 94 L50 86 Z',
  loose: 'M41 104 C28 64 48 30 84 26 L80 12 L102 23 L116 10 L118 26 C156 32 172 66 159 104 L150 86 L139 95 L129 78 L114 92 L99 76 L86 93 L72 78 L61 95 L50 86 Z',
  flat: 'M39 116 C26 62 54 28 100 28 C146 28 174 62 161 116 L151 92 L142 106 L131 82 L118 101 L102 78 L88 102 L74 82 L62 108 L50 92 Z',
  wild: 'M40 104 L22 88 L40 80 L24 54 L48 58 L46 28 L70 42 L80 14 L94 36 L112 12 L122 38 L150 20 L148 50 L176 46 L162 72 L180 84 L160 104 L150 86 L139 96 L128 78 L114 94 L100 76 L86 94 L72 78 L60 96 L50 86 Z',
}

// The headband's loose ends say as much as the hair does.
const TAILS = {
  high: 'M156 70 C172 58 178 42 194 38 C190 52 184 62 172 72 C182 70 190 72 198 78 C184 84 170 84 156 80 Z',
  low: 'M154 74 C168 78 172 96 170 124 C162 116 158 106 156 96 C156 108 152 118 146 126 C144 108 146 90 150 80 Z',
}

const HEAD = 'M46 92 C46 54 70 38 100 38 C130 38 154 54 154 92 L152 120 C149 150 124 174 100 176 C76 174 51 150 48 120 Z'

const teeth = (d, cuts) => shape(d, WHITE, 6) + line(cuts, 3.5)
const flame = 'M100 -4 C112 14 132 6 138 -2 C142 18 166 20 178 14 C172 36 190 52 200 54 C186 70 192 92 200 104 C184 110 184 136 188 150 C170 150 160 172 156 186 L44 186 C40 172 30 150 12 150 C16 136 16 110 0 104 C8 92 14 70 0 54 C10 52 28 36 22 14 C34 20 58 18 62 -2 C68 6 88 14 100 -4 Z'

export const MOODS = {
  fired: {
    name: 'Fired up', skin: '#ffd447', band: '#e6231f', hair: 'up', tails: 'high',
    behind: shape(flame, '#ffb01f'),
    face: line('M54 96 L86 106', 8) + line('M146 96 L114 106', 8)
      + both(x => dot(x, 118, 13, WHITE, 12) + dot(x, 118, 9) + dot(x + 3, 114, 3.4, WHITE))
      + shape('M66 138 C86 144 114 144 136 136 C134 160 118 168 100 167 C82 166 70 156 66 138 Z', '#7a1020', 6) + shape('M68 139 C88 145 114 145 134 138 L132 147 L121 146 L116 155 L111 147 C96 149 82 148 71 147 Z', WHITE),
  },
  happy: {
    name: 'Happy', skin: '#fff0c2', band: '#ff7a1a', hair: 'loose', tails: 'high',
    behind: [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M100 -8 L108 -34 L92 -34 Z" fill="${WHITE}" transform="rotate(${a} 100 100)"/>`).join(''),
    face: line('M60 119 C64 104 84 104 88 119', 7) + line('M112 119 C116 104 136 104 140 119', 7)
      + dot(60, 134, 9, '#ffab7d', 6) + dot(140, 134, 9, '#ffab7d', 6)
      + shape('M74 134 C90 139 110 139 126 134 C126 156 114 165 100 165 C86 165 74 156 74 134 Z', '#7a1020', 6) + shape('M85 157 C92 149 108 149 115 157 C108 163 92 163 85 157 Z', '#ff7f86'),
  },
  calm: {
    name: 'Calm', skin: '#c9f5dd', band: '#0b6e68', hair: 'loose', tails: 'low',
    behind: line('M6 60 C20 50 30 70 44 60', 5, WHITE) + line('M-8 84 C8 74 18 94 34 84', 5, WHITE) + line('M160 34 C174 24 184 44 198 34', 5, WHITE) + line('M172 142 C184 132 194 152 208 142', 5, WHITE),
    face: line('M60 114 C65 125 83 125 88 114', 6) + line('M112 114 C117 125 135 125 140 114', 6)
      + line('M62 99 C68 95 78 95 84 98', 4) + line('M138 99 C132 95 122 95 116 98', 4)
      + dot(60, 134, 8, '#86dcb8', 5) + dot(140, 134, 8, '#86dcb8', 5)
      + line('M84 146 C92 155 108 155 116 146', 6),
  },
  okay: {
    name: 'Okay', skin: '#ece6f7', band: '#5b4f86', hair: 'loose', tails: 'low',
    behind: '',
    face: line('M62 101 L86 101', 5) + line('M114 97 C122 90 132 90 139 95', 5)
      + both(x => dot(x, 118, 7.5, INK, 10) + dot(x + 2.5, 114, 2.6, WHITE))
      + line('M82 148 C92 146 104 151 118 146', 6),
  },
  tired: {
    name: 'Tired', skin: '#c3c8f7', band: '#23245c', hair: 'flat', tails: 'low',
    behind: line('M170 44 L188 44 L170 64 L188 64', 6, WHITE) + line('M182 12 L195 12 L182 27 L195 27', 5, WHITE),
    face: both(x => shape(`M${x - 14} 118 L${x + 14} 118 C${x + 12} 131 ${x - 12} 131 ${x - 14} 118 Z`, WHITE) + shape(`M${x - 7} 118 L${x + 7} 118 C${x + 6} 128 ${x - 6} 128 ${x - 7} 118 Z`) + line(`M${x - 15} 118 L${x + 15} 118`, 7) + line(`M${x - 9} 137 C${x - 4} 140 ${x + 4} 140 ${x + 9} 137`, 3.5))
      + dot(101, 156, 8, '#3b1a4d', 9) + `<ellipse cx="101" cy="156" rx="8" ry="9" fill="none" stroke="${INK}" stroke-width="5"/>`,
    over: `<circle cx="126" cy="146" r="13" fill="#eef4ff" stroke="${INK}" stroke-width="4"/>` + line('M120 142 C121 138 124 137 127 137', 3, WHITE),
  },
  stressed: {
    name: 'Stressed', skin: '#ffc9dd', band: '#8a1450', hair: 'wild', tails: 'high',
    behind: line('M4 44 L18 52 L8 62 L24 70', 5, WHITE) + line('M196 118 L182 124 L194 134 L178 142', 5, WHITE) + line('M2 126 L16 130 L6 142 L20 148', 5, WHITE),
    face: both(x => `<circle cx="${x}" cy="117" r="15" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>` + dot(x, 117, 3.6))
      + line('M58 98 C64 92 74 91 82 95', 5) + line('M142 98 C136 92 126 91 118 95', 5)
      + teeth('M72 145 L80 140 L90 145 L100 140 L110 145 L120 140 L128 145 L128 159 L120 163 L110 159 L100 163 L90 159 L80 163 L72 159 Z', 'M73 152 L127 152 M86 143 L86 161 M100 141 L100 162 M114 143 L114 161'),
    over: shape('M150 96 C158 108 161 114 156 121 C152 126 144 125 142 119 C140 112 145 106 150 96 Z', '#8fdcff', 4) + shape('M40 122 C46 131 48 136 45 141 C42 145 36 144 34 139 C33 134 37 129 40 122 Z', '#8fdcff', 4),
  },
  down: {
    name: 'Down', skin: '#b4d9ff', band: '#123a7d', hair: 'flat', tails: 'low',
    behind: [20, 38, 162, 180].map((x, i) => line(`M${x} ${[-6, -20, -20, -6][i]} L${x} ${[34, 16, 16, 34][i]}`, 5, '#0d2c66')).join(''),
    face: line('M58 108 C66 106 76 101 84 95', 5) + line('M142 108 C134 106 124 101 116 95', 5)
      + both(x => dot(x, 120, 12.5, INK, 13) + dot(x + 4, 114, 4.4, WHITE) + dot(x - 4, 126, 2.6, WHITE))
      + line('M84 158 C92 148 108 148 116 158', 6),
    over: shape('M62 130 C70 143 73 151 67 158 C62 163 53 161 51 154 C50 146 57 140 62 130 Z', '#eaf6ff', 4),
  },
  anxious: {
    name: 'Anxious', skin: '#e9f7b4', band: '#3f6b12', hair: 'wild', tails: 'low',
    behind: line('M10 70 C2 80 18 88 8 100', 5, WHITE) + line('M190 70 C198 80 182 88 192 100', 5, WHITE),
    face: line('M58 106 C66 104 76 98 84 92', 6) + line('M142 106 C134 104 124 98 116 92', 6)
      + line('M60 112 L84 120 L60 128', 7) + line('M140 112 L116 120 L140 128', 7)
      + line('M74 154 C79 146 84 146 88 153 C92 160 98 160 102 153 C106 146 112 146 116 153 C119 158 123 159 127 155', 7),
    over: shape('M152 92 C160 104 163 110 158 117 C154 122 146 121 144 115 C142 108 147 102 152 92 Z', '#8fdcff', 4),
    // Doubled over, both arms around a stomach that's tied in a knot.
    body: shape('M46 184 C40 142 58 112 100 112 C142 112 160 142 154 184 Z', '#3f6b12', 6)
      + `<circle cx="100" cy="150" r="30" fill="#e9f7b4" stroke="${INK}" stroke-width="6"/>`
      + line('M100 150 C104 144 112 148 110 156 C107 166 92 165 88 155 C84 142 97 131 109 135', 5.5, '#e6231f')
      + line('M122 126 L130 117 M133 139 L145 135 M78 126 L70 117 M67 139 L55 135', 5, '#ffd21f')
      + shape('M50 140 C44 160 54 178 78 176 C88 175 88 163 78 162 C68 161 66 152 66 144 Z', '#e9f7b4', 6) + shape('M150 140 C156 160 146 178 122 176 C112 175 112 163 122 162 C132 161 134 152 134 144 Z', '#e9f7b4', 6),
  },
  heartbroken: {
    name: 'Heartbroken', skin: '#f3d3ff', band: '#5b1580', hair: 'flat', tails: 'low',
    behind: '',
    face: line('M58 106 C66 104 76 99 84 92', 6) + line('M142 106 C134 104 124 99 116 92', 6)
      + line('M60 116 C65 126 83 126 88 116', 7) + line('M112 116 C117 126 135 126 140 116', 7)
      + shape('M64 126 L82 126 L80 160 C76 168 68 168 65 160 Z', '#8fdcff', 4) + shape('M118 126 L136 126 L135 160 C132 168 124 168 120 160 Z', '#8fdcff', 4)
      + line('M90 158 C95 150 105 150 110 158', 6),
    // The heart has come apart, and there's a hand under each half.
    body: shape('M48 184 C42 142 60 112 100 112 C140 112 158 142 152 184 Z', '#5b1580', 6)
      + shape('M96 128 C86 108 50 112 52 140 C54 160 78 172 92 184 L98 168 L86 158 L99 147 L88 138 Z', '#ff2d4f', 6)
      + shape('M108 126 C120 106 152 112 149 139 C147 160 122 172 105 184 L111 168 L99 157 L112 146 L101 137 Z', '#ff2d4f', 6)
      + line('M64 134 C65 127 70 123 77 123', 5, WHITE)
      + dot(52, 166, 11, INK) + dot(52, 166, 6.5, '#f3d3ff') + dot(148, 166, 11, INK) + dot(148, 166, 6.5, '#f3d3ff'),
  },
  angry: {
    name: 'Angry', skin: '#ff8d78', band: '#17131f', hair: 'up', tails: 'high',
    behind: [[14, 60], [186, 116]].map(([x, y]) => dot(x, y, 15, WHITE, 13) + dot(x + 13, y - 9, 11, WHITE) + dot(x - 12, y + 7, 9, WHITE)).join(''),
    face: shape('M56 108 L92 121 C88 131 64 131 56 108 Z', WHITE, 5) + shape('M144 108 L108 121 C112 131 136 131 144 108 Z', WHITE, 5) + dot(80, 121, 4.5) + dot(120, 121, 4.5)
      + line('M50 96 L92 113', 9) + line('M150 96 L108 113', 9)
      + teeth('M70 158 C76 142 88 139 100 139 C112 139 124 142 130 158 C120 163 80 163 70 158 Z', 'M74 151 L126 151 M87 142 L86 160 M100 140 L100 161 M113 142 L114 160'),
    over: line('M134 60 C135 54 134 50 129 47 M142 58 C142 52 145 48 151 47 M135 68 C134 73 131 76 126 76 M143 67 C144 73 147 75 152 75', 4.5, '#ff3b30'),
  },
}

export function face(mood) {
  const { name, skin, band, hair, tails, behind, face, over = '', body } = MOODS[mood]
  const head = `${shape(TAILS[tails], band, 5)}
    ${shape('M50 104 C36 96 30 108 36 122 C40 132 48 134 52 128 Z', skin, 6)}${shape('M150 104 C164 96 170 108 164 122 C160 132 152 134 148 128 Z', skin, 6)}
    ${shape(HEAD, skin, 7)}${face}${shape(HAIR[hair], INK, 3)}${shape('M41 70 C70 54 130 54 159 70 L161 84 C130 68 70 68 39 84 Z', band, 4)}${over}`
  return `<svg class="face" viewBox="0 0 200 184" role="img" aria-label="${name}">${behind}${body ? `${body}<g transform="translate(29 -10) scale(.71)">${head}</g>` : head}</svg>`
}
