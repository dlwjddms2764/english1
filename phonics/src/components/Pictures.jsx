import icons from '../pictures.json'

// 단어 그림. 직접 그린 것(art)과 Microsoft Fluent Emoji(MIT, src/pictures.json)를 쓴다. 모든 기기에서 모양이 같다.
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
  ten: <><rect x="12" y="12" width="96" height="96" rx="22" fill="#8c6bc7" /><text x="60" y="90" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="64" fill="#fff">10</text></>,
  zero: <><rect x="12" y="12" width="96" height="96" rx="22" fill="#e8823a" /><text x="60" y="90" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="80" fill="#fff">0</text></>,
  top: <><path d="M55 10h10v26H55Z" fill="#a9743f" /><path d="M16 46q44-24 88 0-6 30-44 60-38-30-44-60Z" fill="#ef5b5b" /><path d="M20 58q40 14 80 0l-9 15q-31 10-62 0Z" fill="#ffd95e" /><path d="M42 91q18 5 36 0L60 114Z" fill="#4aa9dd" /></>,
  desk: <><path d="M8 40h104v12H8Z" fill="#c98a4b" /><path d="M14 52h10v54H14Zm82 0h10v54H96Z" fill="#a56a33" /><path d="M66 52h34v34H66Z" fill="#dca464" /><path d="M66 68h34" stroke="#a56a33" strokeWidth="3" /><circle cx="83" cy="60" r="3" fill="#6d431c" /><circle cx="83" cy="77" r="3" fill="#6d431c" /><path d="M22 30h30v10H22Z" fill="#4aa9dd" /><path d="M26 21h24v9H26Z" fill="#ef5b5b" /></>,
  jam: <><path d="M26 38h68v58q0 12-12 12H38q-12 0-12-12Z" fill="#d8344f" /><path d="M78 38h16v58q0 12-12 12h-8Z" fill="#b01f3b" /><rect x="22" y="18" width="76" height="20" rx="6" fill="#ffd95e" /><rect x="34" y="54" width="52" height="38" rx="6" fill="#fff" /><path d="M60 86q-20-14-12-23 7-5 12 2 5-7 12-2 8 9-12 23Z" fill="#ef5b5b" /></>,
  gum: <><g transform="rotate(-18 60 60)"><rect x="12" y="40" width="96" height="40" rx="6" fill="#f58ab0" /><rect x="40" y="40" width="68" height="40" rx="6" fill="#4db59a" /><path d="M46 40v40m56-40v40" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" /><text x="74" y="68" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="22" fill="#fff">GUM</text></g></>,
  yellow: <><path d="M20 40q10-30 36-20 24-18 40 6 22 12 8 34 10 28-18 34-16 24-36 8-30 8-32-18-18-18 2-44Z" fill="#ffd21f" /><circle cx="18" cy="98" r="8" fill="#ffd21f" /><circle cx="106" cy="100" r="6" fill="#ffd21f" /><path d="M40 38q10-10 22-6" stroke="#fff3a8" strokeWidth="7" strokeLinecap="round" fill="none" /></>,
  yogurt: <><path d="M28 42h64l-9 66H37Z" fill="#fff" /><path d="M76 42h16l-9 66H72Z" fill="#dbe5ea" /><path d="M31 62h58l-4 28H35Z" fill="#f58ab0" /><ellipse cx="60" cy="42" rx="34" ry="8" fill="#fbe3ec" /><path d="M66 40 88 8" stroke="#8fa3ad" strokeWidth="6" strokeLinecap="round" /><circle cx="50" cy="76" r="6" fill="#d8344f" /><circle cx="66" cy="78" r="6" fill="#d8344f" /><path d="M28 42h64l-9 66H37Z" fill="none" stroke="#9db4bf" strokeWidth="2.5" /></>,
  zoo: <><path d="M14 40h10v68H14Zm82 0h10v68H96Z" fill="#a56a33" /><path d="M8 14h104v30H8Z" fill="#4db59a" /><text x="60" y="38" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="27" fill="#fff">ZOO</text><svg x="24" y="50" width="38" height="56" viewBox="0 0 32 32" dangerouslySetInnerHTML={{ __html: icons.giraffe }} /><svg x="58" y="54" width="38" height="52" viewBox="0 0 32 32" dangerouslySetInnerHTML={{ __html: icons.lion }} /></>,
  quiz: <><rect x="22" y="10" width="76" height="100" rx="8" fill="#fff" stroke="#9db4bf" strokeWidth="3" /><text x="60" y="58" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="50" fill="#e2574c">?</text><path d="M50 74h36M50 88h36M50 101h24" stroke="#9db4bf" strokeWidth="4" strokeLinecap="round" /><path d="m33 73 4 4 7-8M33 87l4 4 7-8" stroke="#3fae83" strokeWidth="4" fill="none" /></>,
  quilt: <>{[...Array(9)].map((_, i) => <g key={i} transform={`translate(${12 + (i % 3) * 32} ${12 + Math.floor(i / 3) * 32})`}><rect width="32" height="32" fill={['#ef5b5b', '#ffd95e', '#4aa9dd', '#4db59a'][(i * 3) % 4]} /><path d="M16 5 27 16 16 27 5 16Z" fill="#fff" opacity=".75" /></g>)}<rect x="12" y="12" width="96" height="96" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="6 5" /></>,
  igloo: <><path d="M10 98a50 56 0 0 1 100 0Z" fill="#e4f4fb" /><path d="M78 98a50 56 0 0 0-20-55 50 56 0 0 1 52 55Z" fill="#c3e2f0" /><path d="M18 74h84M32 56h56M60 42v14M42 56v18m36-18v18M28 74v24m64-24v24" stroke="#8fc3da" strokeWidth="3" fill="none" /><path d="M40 98a20 26 0 0 1 40 0Z" fill="#8fc3da" /><path d="M47 98a13 18 0 0 1 26 0Z" fill="#1d5a6b" /><path d="M4 98h112v8H4Z" fill="#fff" /></>,
  mop: <><path d="M76 6 84 10 62 66 54 62Z" fill="#c98a4b" /><path d="M40 58l34 12-4 12-34-12Z" fill="#4aa9dd" /><path d="M36 68q-14 14-16 38 8 6 12-4 2 12 12 8 4 6 11-3 8 6 11-4 10 0 8-10-2-8-4-13Z" fill="#fff" /><path d="M40 76q-6 12-8 26m20-22q-5 12-8 28m18-24q-2 12-7 22" stroke="#b9ced8" strokeWidth="3" fill="none" /></>,
  three: <><rect x="12" y="12" width="96" height="96" rx="22" fill="#4aa9dd" /><text x="60" y="88" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="78" fill="#fff">3</text></>,
  chip: <><path d="M22 12h62l-4 10 6 78-6 10H26l-6-10 6-78Z" fill="#e2574c" /><path d="M70 12h14l-4 10 6 78-6 10H66l8-10-6-78Z" fill="#b93f3a" /><path d="M24 22h58M20 100h66" stroke="#ffd95e" strokeWidth="4" /><ellipse cx="53" cy="58" rx="24" ry="19" fill="#fff3da" /><path d="M36 60q4-16 20-16 14 4 13 15-6 13-20 13-13-2-13-12Z" fill="#ffc93f" /><path d="M43 61q10 4 19-7" stroke="#d98f1f" strokeWidth="3" strokeLinecap="round" fill="none" /><g fill="#ffc93f" stroke="#d98f1f" strokeWidth="2.5"><path d="M78 92q6-16 22-14 14 6 10 18-8 12-22 10-12-4-10-14Z" /><path d="M84 94q12 4 20-8" fill="none" strokeLinecap="round" /></g></>,
  chin: <><path d="M24 8h72v46q0 46-36 52-36-6-36-52Z" fill="#ffd0a8" /><path d="M42 76q18 34 36 0-4 26-18 30-14-4-18-30Z" fill="#f5a978" /><circle cx="44" cy="30" r="5" fill="#12323c" /><circle cx="76" cy="30" r="5" fill="#12323c" /><path d="M60 34v14h-7" stroke="#dd9a6c" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M46 62q14 10 28 0" stroke="#a43b4a" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M116 92H84m12-12L82 92l14 12" stroke="#e2574c" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" /></>,
  kick: <><path d="M4 110h112" stroke="#7cc48f" strokeWidth="7" strokeLinecap="round" /><circle cx="36" cy="16" r="12" fill="#ffd0a8" /><path d="M25 13q2-13 13-12 11 2 10 11-12-5-23 1Z" fill="#7d4f26" /><path d="M28 30h18l2 34H26Z" fill="#e2574c" /><path d="M44 36 60 50M30 36 14 50" stroke="#ffd0a8" strokeWidth="7" strokeLinecap="round" /><path d="M31 64 27 100" stroke="#4aa9dd" strokeWidth="12" strokeLinecap="round" /><path d="M42 64 74 78" stroke="#4aa9dd" strokeWidth="12" strokeLinecap="round" /><path d="M22 98h16v9H20ZM72 72l10-7 6 4-8 17-9-4Z" fill="#12323c" /><circle cx="102" cy="58" r="13" fill="#fff" stroke="#12323c" strokeWidth="3" /><path d="m102 52 6 4-2 7h-8l-2-7Z" fill="#12323c" /><path d="M80 48l-7-5M88 40l-4-8" stroke="#ffc93f" strokeWidth="4" strokeLinecap="round" /></>,
  this: <><path d="M8 100h104" stroke="#b9ced8" strokeWidth="5" strokeLinecap="round" /><path d="M82 62 88 76l15 1-12 10 4 15-13-9-13 9 4-15-12-10 15-1Z" fill="#ffc93f" /><path d="M18 34q0-10 10-10h22l16 22q5 9-3 11l-14-13v10q0 16-15 16-16 0-16-16Z" fill="#ffd0a8" /><path d="M14 20h20v26H14Z" fill="#4aa9dd" transform="rotate(-8 24 33)" /></>,
  that: <><path d="M8 100h104" stroke="#b9ced8" strokeWidth="5" strokeLinecap="round" /><path d="M100 12 103 20l9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z" fill="#ffc93f" /><path d="M50 60 82 34" stroke="#b9ced8" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" /><path d="M12 96 8 78l16-12 22-12q9-2 8 6L38 72q8 4 4 12L28 98Z" fill="#ffd0a8" /><path d="m2 82 16-10 14 22-16 10Z" fill="#4aa9dd" /></>,
  lake: <><path d="M6 66 38 20l20 28 14-18 42 36Z" fill="#7a9c8d" /><path d="M28 34 38 20l11 15-7 5-6-5ZM64 40l8-10 12 10-8 3-5-3Z" fill="#fff" /><path d="M4 66h112v42q0 6-6 6H10q-6 0-6-6Z" fill="#7cc48f" /><ellipse cx="60" cy="88" rx="46" ry="19" fill="#4aa9dd" /><path d="M32 84q7-5 14 0m18 9q7-5 14 0M56 78q7-5 14 0" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" /></>,
  five: <><rect x="12" y="12" width="96" height="96" rx="22" fill="#4db59a" /><text x="60" y="88" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize="78" fill="#fff">5</text></>,
  cube: <><path d="M60 10 104 34 60 58 16 34Z" fill="#ffd95e" /><path d="M16 34 60 58v52L16 86Z" fill="#e8823a" /><path d="M104 34 60 58v52l44-24Z" fill="#c9622a" /></>,
  tail: <><path d="M4 118V70q0-26 28-26 26 0 28 26v48Z" fill="#e8823a" /><path d="M50 100q34 8 38-24 2-22-8-38 26 4 30 36 0 42-46 42-14-2-14-16Z" fill="#e8823a" /><path d="M80 38q26 4 30 34-8-8-14-4-8-2-9 4 0-20-7-34Z" fill="#fff3da" /><path d="M58 8v0M50 10l18 18m0-14v14H54" stroke="#e2574c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></>,
  tray: <><path d="M6 72h108l-12 24q-3 6-10 6H28q-7 0-10-6Z" fill="#a56a33" /><ellipse cx="60" cy="72" rx="54" ry="13" fill="#dca464" /><ellipse cx="60" cy="71" rx="43" ry="8" fill="#c98a4b" /><path d="M32 40h24v26q-12 6-24 0Z" fill="#4aa9dd" /><path d="M56 46q11 0 9 9-2 6-9 5" stroke="#4aa9dd" strokeWidth="4" fill="none" /><ellipse cx="82" cy="68" rx="16" ry="5" fill="#fff" /><circle cx="82" cy="58" r="9" fill="#e2574c" /><path d="M82 50q0-6 5-8" stroke="#3f9674" strokeWidth="3" strokeLinecap="round" fill="none" /></>,
  sea: <><rect x="6" y="10" width="108" height="100" rx="14" fill="#bfe6f5" /><circle cx="84" cy="34" r="12" fill="#ffd95e" /><path d="M6 54h108v42q0 14-14 14H20q-14 0-14-14Z" fill="#2f86c1" /><path d="M6 78h108v18q0 14-14 14H20q-14 0-14-14Z" fill="#1f6a9e" /><path d="M16 66q8-7 16 0t16 0m14 0q8-7 16 0t16 0M26 90q8-7 16 0t16 0m14 0q8-7 16 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" /></>,
}
const ko = { cake: '케이크', game: '게임', lake: '호수', wave: '파도', bike: '자전거', five: '다섯', rope: '밧줄', home: '집', cube: '정육면체', mule: '노새', cute: '귀여운', rain: '비', train: '기차', tail: '꼬리', mail: '우편', day: '날', say: '말하다', play: '놀다', tray: '쟁반', bee: '벌', tree: '나무', feet: '발', sea: '바다', leaf: '나뭇잎', tea: '차', boat: '배', coat: '외투', ship: '배', shoe: '신발', shop: '가게', chair: '의자', cheese: '치즈', lunch: '점심', chin: '턱', chip: '감자칩', three: '셋', bath: '목욕', tooth: '이', thumb: '엄지손가락', this: '이것', that: '저것', clock: '시계', kick: '차다', song: '노래', apple: '사과', ant: '개미', igloo: '이글루', pin: '핀', lip: '입술', octopus: '문어', mop: '대걸레', umbrella: '우산', egg: '달걀', bed: '침대', hot: '뜨거운', soap: '비누', ox: '황소', ten: '열', zero: '영', top: '팽이', desk: '책상', jam: '잼', gum: '껌', yellow: '노란색', yogurt: '요구르트', zoo: '동물원', quiz: '퀴즈', quilt: '퀼트 이불', tiger: '호랑이', bear: '곰', hand: '손', nose: '코', net: '그물', nut: '견과', dog: '개', duck: '오리', fish: '물고기', fan: '부채', fox: '여우', cat: '고양이', cup: '컵', cap: '야구 모자', king: '왕', key: '열쇠', kite: '연', pig: '돼지', pen: '펜', pizza: '피자', goat: '염소', gift: '선물', lion: '사자', lemon: '레몬', leg: '다리', jet: '제트기', juice: '주스', web: '거미줄', water: '물', wolf: '늑대', rabbit: '토끼', robot: '로봇', ring: '반지', van: '승합차', vest: '조끼', violin: '바이올린', 'yo-yo': '요요', zebra: '얼룩말', queen: '여왕', box: '상자',  moon: '달', milk: '우유', map: '지도', mouse: '쥐', sun: '해', ball: '공', hat: '모자', house: '집', sock: '양말', bus: '버스' }

export const wordKo = (w) => ko[w]
export const Picture = ({ word }) => art[word]
  ? <svg className="picture" viewBox="0 0 120 120" role="img" aria-label={ko[word]}>{art[word]}</svg>
  : <svg className="picture" viewBox="-2 -2 36 36" role="img" aria-label={ko[word]} dangerouslySetInnerHTML={{ __html: icons[word] }} />

// 배우는 글자만 색으로 강조한 단어
export const Word = ({ word, planet }) => {
  if (planet.magic) { // cake처럼 떨어져 있는 a와 e를 함께 강조한다
    const at = word.indexOf(planet.focus[0])
    return <span className="word" lang="en">{word.slice(0, at)}<b>{word[at]}</b>{word.slice(at + 1, -1)}<b>e</b></span>
  }
  const n = planet.focus.length, i = planet.atEnd ? word.length - n : word.indexOf(planet.focus)
  return <span className="word" lang="en">{word.slice(0, i)}<b>{word.slice(i, i + n)}</b>{word.slice(i + n)}</span>
}

export const Speaker = () => <svg className="speaker" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h9l12-10v32L17 30H8Z" fill="currentColor" /><path d="M34 17q6 7 0 14m5-20q11 13 0 26" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>

// 우주 친구가 쓰는 소품 (src/rewards.js). 뒤에 그리는 것과 앞에 그리는 것을 나눈다.
const behind = {
  rainbow: <g fill="none" strokeWidth="6"><path d="M-54 26a54 60 0 0 1 108 0" stroke="#ef5b5b" /><path d="M-48 26a48 54 0 0 1 96 0" stroke="#ffd95e" /><path d="M-42 26a42 48 0 0 1 84 0" stroke="#4aa9dd" /></g>,
  cape: <><path d="M-20-12Q-48 14-44 32H44Q48 14 20-12Z" fill="#e2574c" /><path d="M20-12Q48 14 44 32H26Q32 8 12-12Z" fill="#b93f3a" /></>,
  jetpack: <><path d="M-42-6h16v28h-16ZM26-6h16v28H26Z" fill="#c9d6dc" /><path d="M-42-6q8-14 16 0ZM26-6q8-14 16 0Z" fill="#e2574c" /><path d="M-40 22h12l-6 12ZM28 22h12l-6 12Z" fill="#ffb02e" /></>,
}
const front = {
  scarf: <><path d="M-27 8q27 12 54 0l1 10q-28 12-56 0Z" fill="#e2574c" /><path d="m8 18 13-2 5 19-12 3Z" fill="#b93f3a" /></>,
  glasses: <><path d="M-2-8h6" stroke="#c43f8a" strokeWidth="3" /><g fill="#ff8fc7" fillOpacity=".55" stroke="#c43f8a" strokeWidth="2.5" strokeLinejoin="round"><path transform="translate(-11 -8)" d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z" /><path transform="translate(13 -8)" d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z" /></g></>,
  cap: <><path d="M-19-25q2-23 19-23t19 23Z" fill="#c98a4b" /><path d="M-19-28h38v5h-38Z" fill="#7d4f26" /><ellipse cy="-23" rx="30" ry="5" fill="#dca464" /></>,
  helmet: <><circle cy="-9" r="37" fill="#bfe6f5" fillOpacity=".25" stroke="#fff" strokeWidth="4" /><path d="M-22-26q8-12 20-13" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M-28 16h56v9h-56Z" fill="#fff" /><path d="M-28 21h56v4h-56Z" fill="#c9d6dc" /></>,
  crown: <><path d="m-20-24-3-23 12 10 11-17 11 17 12-10-3 23Z" fill="#ffd21f" /><path d="M-20-29h40v6h-40Z" fill="#eebb3c" /><circle cy="-34" r="3.5" fill="#e2574c" /></>,
}

export const Friend = ({ happy, wear = {} }) => (
  <g>
    {behind[wear.sky]}{behind[wear.back]}
    <path d="M0-30v-14" stroke="#3f9674" strokeWidth="4" /><circle cy="-47" r="6" fill="#ffd95e" />
    <path d="M-28 26q-6-58 28-58t28 58Z" fill="#7bd6ae" /><path d="M10-30q22 8 18 56H14q8-34-4-56Z" fill="#59b894" />
    <circle cx="-9" cy="-8" r="8" fill="#fff" /><circle cx="11" cy="-8" r="8" fill="#fff" />
    <circle cx="-8" cy="-7" r="4" fill="#12323c" /><circle cx="12" cy="-7" r="4" fill="#12323c" />
    <path d={happy ? 'M-8 6q9 14 18 0Z' : 'M-6 8q7 6 14 0'} fill={happy ? '#a43b4a' : 'none'} stroke="#12323c" strokeWidth="2.5" strokeLinecap="round" />
    {front[wear.neck]}{front[wear.face]}{front[wear.head]}
  </g>
)

export const FriendPic = ({ wear, happy, className = '' }) => <svg className={`cheer ${className}`} viewBox="-60 -62 120 98" aria-hidden="true"><Friend wear={wear} happy={happy} /></svg>

export const Rocket = ({ wear }) => (
  <svg className="rocket" viewBox="0 0 200 270" aria-hidden="true">
    <path className="flame" d="M74 206q-6 34 26 60 32-26 26-60Z" fill="#ff9d3c" /><path className="flame" d="M86 206q-2 20 14 38 16-18 14-38Z" fill="#ffe28a" />
    <path d="M52 138q-38 20-34 70l40-20ZM148 138q38 20 34 70l-40-20Z" fill="#e2574c" />
    <path d="M100 6q58 60 52 150-2 32-14 52H62q-12-20-14-52Q42 66 100 6Z" fill="#fdf3e1" />
    <path d="M100 6q58 60 52 150-2 32-14 52h-24q34-90-14-202Z" fill="#e6d3b8" />
    <path d="M100 6q22 22 35 50-35 14-70 0Q78 28 100 6Z" fill="#e2574c" />
    <circle cx="100" cy="116" r="38" fill="#c9b08c" /><circle cx="100" cy="116" r="31" fill="#1d5a6b" />
    <clipPath id="porthole"><circle cx="100" cy="116" r="31" /></clipPath>
    <g clipPath="url(#porthole)"><g transform="translate(100 128) scale(.86)"><Friend happy wear={{ ...wear, sky: null, back: null }} /></g></g>
  </svg>
)

export const Planet = ({ letter }) => (
  <svg className="planet" viewBox="0 0 320 320" aria-hidden="true">
    <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffa08c" /><stop offset="1" stopColor="#f0607a" /></linearGradient><clipPath id="pc"><circle cx="160" cy="160" r="118" /></clipPath></defs>
    <path d="M52 200Q-10 238 20 256q44 20 160-32T302 92q-12-24-66 6" fill="none" stroke="#ffd35c" strokeWidth="13" />
    <circle cx="160" cy="160" r="118" fill="url(#pg)" />
    <g clipPath="url(#pc)"><path d="M20 110q70 26 130-4t150 10v26q-80-24-140 4T20 140Z" fill="#ffb7a3" opacity=".7" /><path d="M230 20q60 140-80 270h170V20Z" fill="#c73f63" opacity=".35" /><circle cx="96" cy="222" r="18" fill="#d94d6b" /><circle cx="214" cy="72" r="12" fill="#e9748a" /></g>
    <text x="156" y="196" textAnchor="middle" fontFamily="Andika" fontWeight="700" fontSize={letter.length > 2 ? 104 : 150} fill="#fff">{letter}</text>
    <path d="M52 200Q-10 238 20 256q44 20 160-32T302 92" fill="none" stroke="#ffd35c" strokeWidth="13" strokeLinecap="round" />
  </svg>
)
