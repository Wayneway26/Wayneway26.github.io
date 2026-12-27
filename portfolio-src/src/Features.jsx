import React from "react";

export function Mini() {
  const prefix = "brand";
  return <svg className="brand-avatar" viewBox="0 0 128 132" aria-hidden="true" fill="none">
    <defs>
      <linearGradient id={prefix + "-ink"} x2="0" y2="1">
        <stop stopColor="#474760"/><stop offset=".55" stopColor="#29283e"/><stop offset="1" stopColor="#171626"/>
      </linearGradient>
      <linearGradient id={prefix + "-iris"} x2="0" y2="1">
        <stop stopColor="#25192a"/><stop offset=".52" stopColor="#633640"/><stop offset="1" stopColor="#ffb45b"/>
      </linearGradient>
      <filter id={prefix + "-sticker"} x="-25%" y="-25%" width="150%" height="150%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="border"/>
        <feFlood floodColor="#fff9ee"/><feComposite in2="border" operator="in"/>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter={`url(#${prefix}-sticker)`} stroke="#21182a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#35374f" d="M33 120Q33 93 62 90Q93 90 95 120Q62 132 33 120Z"/>
      <path fill="white" d="M46 96L63 125L80 96Z"/>
      <path fill="#b53559" d="M55 101L60 109L57 117L63 125L69 117L66 109L71 101Z"/>
      <path fill="#575776" d="M43 99L41 109L48 110L45 114L60 125L49 98M83 99L85 109L78 110L81 114L66 125L77 98"/>
      <g className="head">
        <path fill="#29283d" d="M16 47Q10 73 20 89L22 82L32 96L34 88L94 90L100 94L101 83L109 89L111 49Z"/>
        <path fill="#ffddc7" d="M24 67C6 57 10 87 27 83C36 109 91 109 100 83C117 86 120 58 102 67L95 34L62 23L29 36Z"/>
        <path stroke="#e8a18a" d="M18 71L22 75M108 71L104 75"/>
        {[43,83].map(x=><g key={x} transform={'translate('+x+' 70)'}>
          <ellipse cy="12" rx="10" ry="4.5" fill="#ff9eab" stroke="none" cx={x<63?-7:7}/>
          <g className="eyes">
            <ellipse rx="10" ry="12" fill="#fff" stroke="none"/>
            <ellipse rx="8" ry="11" fill={`url(#${prefix}-iris)`}/>
            <ellipse cy="-2" rx="3.8" ry="6.5" fill="#271c30" stroke="none"/>
            <path d="M-11 -5Q-3 -16 9 -8" strokeWidth="3.7"/>
            <g fill="white" stroke="none"><circle cx="-4" cy="-6" r="3.6"/><circle cx="4" cy="4" r="1.9"/></g>
          </g>
        </g>)}
        <path d="M34 53Q40 48 46 51M80 51Q86 48 92 53"/>
        <path fill="#ff8796" d="M57 85Q63 87 69 85Q63 99 57 85Z"/>
        <path fill={`url(#${prefix}-ink)`} d="M61 19Q51 4 39 11Q48 12 52 18Q22 17 13 43L9 39Q7 51 16 60L14 68L21 64L26 76Q26 60 40 45L35 58Q54 51 61 34Q66 49 77 54L73 41Q86 57 96 56L92 48Q101 60 100 75L107 63L113 68L111 58Q120 51 118 39L113 44Q106 12 71 18Q77 10 86 9Q71 5 61 19Z"/>
        <path fill="#76768e" stroke="none" d="M18 46Q24 25 48 25L35 31L42 30L27 40L29 35ZM78 24Q101 24 108 45L96 34L98 40Z"/>
        <path stroke="#a6a4b7" d="M32 39L36 36M40 37L43 34M92 34L95 37"/>
        <path fill="#6ef4cf" d="M102 31Q104 44 117 46Q104 48 102 61Q100 48 87 46Q100 44 102 31Z"/>
      </g>
      <path fill="#ffdfc7" d="M36 111Q29 110 26 101Q25 97 29 98L31 101L29 92Q30 87 34 91L37 98L40 90Q44 87 45 93L43 102Q50 100 45 108Z"/>
      <path fill="#444461" d="M32 112L46 106L51 119Q39 130 32 112Z"/>
    </g>
  </svg>
}
