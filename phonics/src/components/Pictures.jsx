// 단어 그림. 기기마다 모양이 다른 이모지 대신 직접 그린다.
const art = {
  moon: <><circle cx="60" cy="60" r="46" fill="#1d5a6b" /><path d="M72 20a42 42 0 1 0 26 62A36 36 0 0 1 72 20Z" fill="#ffd95e" /><circle cx="42" cy="62" r="6" fill="#eebb3c" /><circle cx="58" cy="84" r="4" fill="#eebb3c" /><circle cx="92" cy="40" r="3" fill="#fff" /></>,
  milk: <><path d="M32 44 44 22h36l10 22v62H32Z" fill="#fff" /><path d="M32 44 44 22h36l10 22Z" fill="#5fb7e8" /><path d="M44 22v-9h36v9Z" fill="#3d93c6" /><path d="M76 44h14v62H76Z" fill="#d8e6ec" /><path d="M32 74q11-9 22 0t22 0v32H32Z" fill="#5fb7e8" /><path d="M54 50q-10 13 0 16 10-3 0-16Z" fill="#5fb7e8" /><path d="M32 44 44 22h36l10 22v62H32Z" fill="none" stroke="#2b6f97" strokeWidth="3" strokeLinejoin="round" /></>,
  map: <><path d="m14 32 30-12v70l-30 12Z" fill="#f7e3a8" /><path d="m44 20 32 12v70L44 90Z" fill="#fff2c9" /><path d="m76 32 30-12v70l-30 12Z" fill="#f7e3a8" /><path d="m14 74 30-14v30l-30 12ZM76 32l30-12v26L76 60Z" fill="#7cc48f" /><path d="M26 56q14-14 28-2t30 20" fill="none" stroke="#c2703d" strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" /><path d="m80 68 12 12m0-12L80 80" stroke="#e24b4b" strokeWidth="6" strokeLinecap="round" /><path d="m14 32 30-12 32 12 30-12v70l-30 12-32-12-30 12ZM44 20v70m32-58v70" fill="none" stroke="#a9803c" strokeWidth="2.5" strokeLinejoin="round" /></>,
  mouse: <><path d="M92 88q22-4 18-26" fill="none" stroke="#e79aa5" strokeWidth="5" strokeLinecap="round" /><ellipse cx="68" cy="80" rx="36" ry="25" fill="#a9b4bd" /><circle cx="28" cy="42" r="17" fill="#a9b4bd" /><circle cx="28" cy="42" r="10" fill="#f3b5be" /><circle cx="64" cy="40" r="19" fill="#a9b4bd" /><circle cx="64" cy="40" r="11" fill="#f3b5be" /><path d="M10 78q8-32 36-32t30 26-26 24q-26 2-40-18Z" fill="#c3ccd3" /><circle cx="36" cy="66" r="4.5" fill="#222f38" /><circle cx="11" cy="77" r="5" fill="#e2707f" /><path d="m22 80-18 8m20-4-12 14" stroke="#6d7a84" strokeWidth="2" strokeLinecap="round" /></>,
  sun: <><g stroke="#ff9d3c" strokeWidth="8" strokeLinecap="round">{[...Array(8)].map((_, i) => <path key={i} d="M60 18V8" transform={`rotate(${i * 45} 60 60)`} />)}</g><circle cx="60" cy="60" r="32" fill="#ffc93f" /><path d="M60 28a32 32 0 0 1 0 64 40 40 0 0 0 0-64Z" fill="#ffb02e" /></>,
  ball: <><circle cx="60" cy="60" r="44" fill="#fff" /><path d="M60 16q-50 34-18 84A44 44 0 0 1 60 16Z" fill="#ef5b5b" /><path d="M60 16q34 40 14 86 32-10 30-46-8-34-44-40Z" fill="#4aa9dd" /><circle cx="60" cy="18" r="7" fill="#ffd95e" /><circle cx="60" cy="60" r="44" fill="none" stroke="#37616f" strokeWidth="3" /></>,
  hat: <><ellipse cx="60" cy="84" rx="50" ry="14" fill="#d9a255" /><path d="M32 82q-2-52 28-52t28 52q-28 12-56 0Z" fill="#edbd72" /><path d="M31 68q29 12 58 0l-1 14q-28 12-56 0Z" fill="#e2574c" /></>,
  house: <><path d="M26 54h68v50H26Z" fill="#fff0d2" /><path d="M78 24h12v24H78Z" fill="#a5573f" /><path d="M14 58 60 18l46 40Z" fill="#df604e" /><path d="M52 74h18v30H52Z" fill="#8a5a3b" /><circle cx="66" cy="90" r="2" fill="#ffd95e" /><path d="M32 66h14v14H32ZM76 66h14v14H76Z" fill="#6ec1e8" stroke="#fff" strokeWidth="3" /></>,
  sock: <><path d="M44 14h36v52q0 8-6 14L56 100q-12 12-26 2t-2-26l16-16Z" fill="#59b894" /><path d="M44 14h36v14H44Z" fill="#fff" /><path d="M44 38h36v9H44Z" fill="#ffd95e" /><path d="m28 76 26 24q-12 12-25 2t-1-26Z" fill="#3f9674" /></>,
  bus: <><rect x="10" y="30" width="100" height="58" rx="10" fill="#ffc22e" /><path d="M10 66h100v12q0 10-10 10H20q-10 0-10-10Z" fill="#f0a416" /><path d="M18 40h17v18H18Zm22 0h17v18H40Zm22 0h17v18H62Zm23 0h18v36H85Z" fill="#bfe6f5" /><circle cx="34" cy="90" r="12" fill="#2c3b43" /><circle cx="86" cy="90" r="12" fill="#2c3b43" /><circle cx="34" cy="90" r="5" fill="#cfd8dc" /><circle cx="86" cy="90" r="5" fill="#cfd8dc" /></>,
}
const ko = { moon: '달', milk: '우유', map: '지도', mouse: '쥐', sun: '해', ball: '공', hat: '모자', house: '집', sock: '양말', bus: '버스' }

export const wordKo = (w) => ko[w]
export const Picture = ({ word }) => <svg className="picture" viewBox="0 0 120 120" role="img" aria-label={ko[word]}>{art[word]}</svg>

export const Speaker = () => <svg className="speaker" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h9l12-10v32L17 30H8Z" fill="currentColor" /><path d="M34 17q6 7 0 14m5-20q11 13 0 26" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>

export const Friend = ({ happy }) => (
  <g>
    <path d="M0-30v-14" stroke="#3f9674" strokeWidth="4" /><circle cy="-47" r="6" fill="#ffd95e" />
    <path d="M-28 26q-6-58 28-58t28 58Z" fill="#7bd6ae" /><path d="M10-30q22 8 18 56H14q8-34-4-56Z" fill="#59b894" />
    <circle cx="-9" cy="-8" r="8" fill="#fff" /><circle cx="11" cy="-8" r="8" fill="#fff" />
    <circle cx="-8" cy="-7" r="4" fill="#12323c" /><circle cx="12" cy="-7" r="4" fill="#12323c" />
    <path d={happy ? 'M-8 6q9 14 18 0Z' : 'M-6 8q7 6 14 0'} fill={happy ? '#a43b4a' : 'none'} stroke="#12323c" strokeWidth="2.5" strokeLinecap="round" />
  </g>
)

export const Rocket = () => (
  <svg className="rocket" viewBox="0 0 200 270" aria-hidden="true">
    <path className="flame" d="M74 206q-6 34 26 60 32-26 26-60Z" fill="#ff9d3c" /><path className="flame" d="M86 206q-2 20 14 38 16-18 14-38Z" fill="#ffe28a" />
    <path d="M52 138q-38 20-34 70l40-20ZM148 138q38 20 34 70l-40-20Z" fill="#e2574c" />
    <path d="M100 6q58 60 52 150-2 32-14 52H62q-12-20-14-52Q42 66 100 6Z" fill="#fdf3e1" />
    <path d="M100 6q58 60 52 150-2 32-14 52h-24q34-90-14-202Z" fill="#e6d3b8" />
    <path d="M100 6q22 22 35 50-35 14-70 0Q78 28 100 6Z" fill="#e2574c" />
    <circle cx="100" cy="116" r="38" fill="#c9b08c" /><circle cx="100" cy="116" r="31" fill="#1d5a6b" />
    <clipPath id="porthole"><circle cx="100" cy="116" r="31" /></clipPath>
    <g clipPath="url(#porthole)"><g transform="translate(100 128) scale(.86)"><Friend happy /></g></g>
  </svg>
)

export const Planet = ({ letter }) => (
  <svg className="planet" viewBox="0 0 320 320" aria-hidden="true">
    <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffa08c" /><stop offset="1" stopColor="#f0607a" /></linearGradient><clipPath id="pc"><circle cx="160" cy="160" r="118" /></clipPath></defs>
    <path d="M52 200Q-10 238 20 256q44 20 160-32T302 92q-12-24-66 6" fill="none" stroke="#ffd35c" strokeWidth="13" />
    <circle cx="160" cy="160" r="118" fill="url(#pg)" />
    <g clipPath="url(#pc)"><path d="M20 110q70 26 130-4t150 10v26q-80-24-140 4T20 140Z" fill="#ffb7a3" opacity=".7" /><path d="M230 20q60 140-80 270h170V20Z" fill="#c73f63" opacity=".35" /><circle cx="96" cy="222" r="18" fill="#d94d6b" /><circle cx="214" cy="72" r="12" fill="#e9748a" /></g>
    <text x="156" y="196" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="150" fill="#fff">{letter}</text>
    <path d="M52 200Q-10 238 20 256q44 20 160-32T302 92" fill="none" stroke="#ffd35c" strokeWidth="13" strokeLinecap="round" />
  </svg>
)
