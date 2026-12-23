import Pepperoni from "./Pepperoni";
import { CHARACTER_OPTIONS } from "./characterOptions";

function FoodBody({ character, facing, outline, accent }) {
    const isBack = facing === "up";
    const isSide = facing === "left" || facing === "right";

    if (character === "tuck") {
        return (
            <>
                <path
                    d={isSide
                        ? "M32 78 Q27 48 39 30 Q50 20 61 30 Q73 48 68 78 Q50 93 32 78 Z"
                        : "M15 76 Q13 44 28 29 Q50 12 72 29 Q87 44 85 76 Q69 94 50 94 Q31 94 15 76 Z"}
                    fill={isBack ? "#c98532" : "#e6ad50"}
                    stroke={outline}
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                {isBack ? (
                    <>
                        <path d="M24 48 Q50 38 76 48 M20 63 Q50 55 80 63" fill="none" stroke="#f3cb7c" strokeWidth="3" />
                        <path d="M32 78 Q50 87 68 78" fill="none" stroke="#a86427" strokeWidth="3" />
                    </>
                ) : (
                    <>
                        <path
                            d={isSide
                                ? "M36 48 Q41 40 46 47 Q51 39 56 47 Q62 39 66 49 L66 56 L35 56 Z"
                                : "M21 50 Q27 42 33 49 Q40 39 47 49 Q55 38 62 49 Q70 41 79 51 L78 58 L22 58 Z"}
                            fill="#66a84f"
                            stroke="#3b1f0e"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <path d={isSide ? "M41 54 L45 59 M58 53 L62 58" : "M31 53 L35 58 M51 52 L55 58 M68 53 L72 58"} stroke="#d94b3d" strokeWidth="4" strokeLinecap="round" />
                    </>
                )}
            </>
        );
    }

    if (character === "poppy") {
        return (
            <>
                <g fill="#ffd46a" stroke={outline} strokeWidth="2">
                    <path d={isSide ? "M39 47 Q36 39 42 35 Q43 27 50 30 Q56 24 60 33 Q68 36 62 47 Z" : "M25 47 Q19 41 25 35 Q25 27 34 30 Q39 21 47 29 Q53 22 59 30 Q68 25 70 35 Q80 34 76 45 L72 50 L28 50 Z"} />
                    <circle cx={isSide ? 45 : 35} cy="38" r="6" />
                    <circle cx="51" cy="33" r="7" />
                    <circle cx={isSide ? 57 : 64} cy="39" r="6" />
                </g>
                <path
                    d={isSide ? "M37 47 L63 47 L59 89 L41 89 Z" : "M23 47 L77 47 L70 90 L30 90 Z"}
                    fill={isBack ? "#f5eee0" : "#fff8e9"}
                    stroke={outline}
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                <path
                    d={isSide ? "M41 50 L46 50 L44 88 L39 88 Z M54 50 L59 50 L57 88 L52 88 Z" : "M31 49 L38 49 L35 89 L28 89 Z M47 49 L54 49 L53 89 L46 89 Z M64 49 L71 49 L68 89 L61 89 Z"}
                    fill={accent}
                    opacity={isBack ? "0.7" : "1"}
                />
                {isBack && <path d="M30 90 Q50 96 70 90" fill="none" stroke="#d8cbb5" strokeWidth="3" />}
            </>
        );
    }

    if (character === "mel") {
        return (
            <>
                <path
                    d={isSide
                        ? "M50 20 Q73 28 70 55 Q67 82 50 91 Q33 82 30 55 Q27 28 50 20 Z"
                        : "M50 14 Q84 24 83 54 Q82 82 50 94 Q18 82 17 54 Q16 24 50 14 Z"}
                    fill="#4a9b50"
                    stroke={outline}
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                {!isBack && (
                    <path
                        d={isSide
                            ? "M50 28 Q67 35 65 55 Q63 73 50 83 Q37 73 35 55 Q33 35 50 28 Z"
                            : "M50 23 Q75 31 74 54 Q73 75 50 85 Q27 75 26 54 Q25 31 50 23 Z"}
                        fill="#ef5a5a"
                        stroke="#27743e"
                        strokeWidth="2"
                    />
                )}
                <g fill="none" stroke="#2e713f" strokeWidth="3" strokeLinecap="round">
                    <path d={isSide ? "M37 34 Q43 39 41 47 M63 34 Q57 39 59 47" : "M29 31 Q37 37 34 47 M43 22 Q49 30 46 39 M57 22 Q53 30 56 39 M71 31 Q63 37 66 47"} />
                    {isBack && <path d="M31 57 Q50 69 69 57 M36 73 Q50 82 64 73" />}
                </g>
                {!isBack && (
                    <g fill="#253b2d">
                        <ellipse cx={isSide ? 44 : 34} cy="41" rx="1.5" ry="2.5" />
                        {!isSide && <ellipse cx="66" cy="41" rx="1.5" ry="2.5" />}
                        {!isSide && <ellipse cx="35" cy="71" rx="1.5" ry="2.5" />}
                        {!isSide && <ellipse cx="65" cy="71" rx="1.5" ry="2.5" />}
                    </g>
                )}
            </>
        );
    }

    if (character === "cupcake") {
        return (
            <>
                <path
                    d={isSide ? "M38 52 L62 52 L58 90 L42 90 Z" : "M20 51 L80 51 L72 90 L28 90 Z"}
                    fill={isBack ? "#d9a06d" : "#c98552"}
                    stroke={outline}
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                <g fill="none" stroke={isBack ? "#b47a4e" : "#e3ad76"} strokeWidth="3">
                    <path d={isSide ? "M45 56 L44 86 M55 56 L56 86" : "M35 55 L33 86 M50 54 L50 88 M65 55 L67 86"} />
                </g>
                <path
                    d={isSide
                        ? "M37 55 Q30 52 35 45 Q30 38 38 34 Q37 24 47 27 Q51 18 58 26 Q69 25 66 36 Q74 42 65 49 Q69 56 61 57 Z"
                        : "M20 56 Q12 50 20 43 Q13 35 22 30 Q19 19 33 22 Q38 10 48 21 Q57 10 63 21 Q77 16 76 29 Q89 34 78 43 Q87 54 75 58 L29 58 Z"}
                    fill={isBack ? "#de9b91" : "#f28a8f"}
                    stroke={outline}
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                {!isBack && (
                    <g fill={accent} stroke={outline} strokeWidth="1">
                        <ellipse cx={isSide ? 45 : 34} cy="38" rx="2" ry="4" transform={`rotate(-25 ${isSide ? 45 : 34} 38)`} />
                        <ellipse cx={isSide ? 56 : 51} cy="31" rx="2" ry="4" transform={`rotate(20 ${isSide ? 56 : 51} 31)`} />
                        {!isSide && <ellipse cx="66" cy="42" rx="2" ry="4" transform="rotate(-20 66 42)" />}
                    </g>
                )}
            </>
        );
    }

    return (
        <>
            <ellipse
                cx="50"
                cy="55"
                rx={isSide ? "27" : "36"}
                ry="34"
                fill="#c9854c"
                stroke={outline}
                strokeWidth="3"
            />
            {!isBack && (
                <ellipse
                    cx="50"
                    cy="51"
                    rx={isSide ? "25" : "34"}
                    ry="29"
                    fill="#f28bb4"
                    stroke="#c85f86"
                    strokeWidth="2"
                />
            )}
            <ellipse
                cx="50"
                cy="56"
                rx={isSide ? "7" : "12"}
                ry="12"
                fill="#3b1f0e"
                stroke={outline}
                strokeWidth="2"
            />
            {!isBack && (
                <g fill={accent} stroke={outline} strokeWidth="1">
                    <ellipse cx="32" cy="38" rx="2" ry="4" transform="rotate(-35 32 38)" />
                    <ellipse cx="50" cy="27" rx="2" ry="4" transform="rotate(18 50 27)" />
                    <ellipse cx="68" cy="39" rx="2" ry="4" transform="rotate(35 68 39)" />
                </g>
            )}
        </>
    );
}

function FoodMascot({ character, accent, size, className, title, facing }) {
    const outline = "#3b1f0e";
    const isSide = facing === "left" || facing === "right";
    const characterName = CHARACTER_OPTIONS.find(({ id }) => id === character)?.name || "Food mascot";
    const eyeY = character === "poppy" ? 65 : character === "cupcake" ? 63 : character === "sprinkles" ? 43 : 56;
    const eyeX = isSide ? [48] : [41, 59];
    const smileY = eyeY + 13;

    return (
        <svg
            className={className}
            viewBox="0 0 100 130"
            width={size}
            height={size * 1.2}
            role="img"
            aria-label={title || characterName}
        >
            <title>{title || characterName}</title>
            <g transform={facing === "left" ? "translate(100 0) scale(-1 1)" : undefined}>
                {isSide ? (
                    <g>
                        <line x1="40" y1="48" x2="31" y2="60" stroke={outline} strokeWidth="4" strokeLinecap="round" />
                        <line x1="34.5" y1="54.5" x2="32" y2="58" stroke={accent} strokeWidth="5" strokeLinecap="round" />
                        <circle cx="29" cy="63" r="6.5" fill="#ffffff" stroke={outline} strokeWidth="3" />
                    </g>
                ) : (
                    <>
                        <g stroke={outline} strokeWidth="4" strokeLinecap="round">
                            <line x1="20" y1="49" x2="9" y2="62" />
                            <line x1="80" y1="49" x2="91" y2="62" />
                        </g>
                        <g stroke={accent} strokeWidth="5" strokeLinecap="round">
                            <line x1="13" y1="57" x2="11" y2="60" />
                            <line x1="87" y1="57" x2="89" y2="60" />
                        </g>
                        <g fill="#ffffff" stroke={outline} strokeWidth="3">
                            <circle cx="7" cy="65" r="6.5" />
                            <circle cx="93" cy="65" r="6.5" />
                        </g>
                    </>
                )}
                <g stroke={outline} strokeWidth="4" strokeLinecap="round">
                    <line x1="42" y1="89" x2="40" y2="104" />
                    <line x1="58" y1="89" x2="60" y2="104" />
                </g>
                <g stroke={outline} strokeWidth="3">
                    <ellipse cx="37" cy="112" rx="10" ry="3" fill="#ffffff" />
                    <ellipse cx="63" cy="112" rx="10" ry="3" fill="#ffffff" />
                    <path d="M28 110 Q28 101 39 101 Q49 102 48 110 Z" fill={accent} />
                    <path d="M72 110 Q72 101 61 101 Q51 102 52 110 Z" fill={accent} />
                </g>

                <FoodBody character={character} facing={facing} outline={outline} accent={accent} />

                {facing !== "up" && (
                    <>
                        {eyeX.map((x) => (
                            <g key={x}>
                                <ellipse cx={x} cy={eyeY} rx={isSide ? "5.5" : "6.5"} ry="8" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
                                <circle cx={x + (isSide ? 1 : 1.5)} cy={eyeY + 2} r={isSide ? "3" : "3.5"} fill={outline} />
                                <circle cx={x + (isSide ? 2 : 2.5)} cy={eyeY} r="1.2" fill="#ffffff" />
                            </g>
                        ))}
                        <path
                            d={isSide ? `M47 ${smileY} Q52 ${smileY + 5} 57 ${smileY}` : `M42 ${smileY} Q50 ${smileY + 7} 58 ${smileY}`}
                            fill="none"
                            stroke={outline}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                        />
                    </>
                )}
                {isSide && (
                    <g>
                        <line x1="60" y1="48" x2="69" y2="60" stroke={outline} strokeWidth="4" strokeLinecap="round" />
                        <line x1="65.5" y1="55.5" x2="68" y2="59" stroke={accent} strokeWidth="5" strokeLinecap="round" />
                        <circle cx="71" cy="63" r="6.5" fill="#ffffff" stroke={outline} strokeWidth="3" />
                    </g>
                )}
            </g>
        </svg>
    );
}

function Character({ character = "pepperoni", accent = "#f59e0b", size = 48, className = "", title, facing = "down" }) {
    if (character === "pepperoni") {
        return <Pepperoni accent={accent} size={size} className={className} title={title || "Pepperoni"} facing={facing} />;
    }

    return (
        <FoodMascot
            character={character}
            accent={accent}
            size={size}
            className={className}
            title={title}
            facing={facing}
        />
    );
}

export default Character;
