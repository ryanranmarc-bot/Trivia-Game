function ChristmasTree() {
  return (
    <svg className="maze-tree" viewBox="0 -4 60 84" aria-hidden="true">
      <rect x="25" y="64" width="10" height="12" rx="2" fill="#7a4a21" stroke="#3b1f0e" strokeWidth="2.5" />
      <g fill="#23a559" stroke="#0b3d24" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M30 36L54 66H6Z" />
        <path d="M30 20L48 48H12Z" />
        <path d="M30 6L44 30H16Z" />
      </g>
      <g fill="#fff">
        <path d="M30 6L37 16Q33 14 30 17Q27 14 23 16Z" />
        <path d="M30 20L39 32Q34 30 30 33Q26 30 21 32Z" />
        <path d="M30 36L42 52Q36 49 30 53Q24 49 18 52Z" />
      </g>
      <circle cx="22" cy="58" r="2.8" fill="#e63946" />
      <circle cx="40" cy="59" r="2.8" fill="#f0c93c" />
      <circle cx="30" cy="43" r="2.6" fill="#4aa3ff" />
      <circle cx="26" cy="26" r="2.4" fill="#e63946" />
      <path d="M30 -3l2 4.2 4.6.7-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6-3.3-3.2 4.6-.7z" fill="#f0c93c" stroke="#b8860b" strokeWidth="1" />
    </svg>
  );
}

export default ChristmasTree;
