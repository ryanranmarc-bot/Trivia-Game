function Pepperoni({ accent = "#f59e0b", size = 48, className = "", title = "Pepperoni", facing = "down" }) {
    const outline = "#3b1f0e";

    const isSide = facing === "left" || facing === "right";

    return (
        <svg
            className={className}
            viewBox="0 0 100 130"
            width={size}
            height={size * 1.2}
            role="img"
            aria-label={title}
        >
            <title>{title}</title>

            {isSide ? (
                <g transform={facing === "left" ? "translate(100 0) scale(-1 1)" : undefined}>
                    {/* Far arm (behind the body) */}
                    <line x1="40" y1="48" x2="31" y2="60" stroke={outline} strokeWidth="4" strokeLinecap="round" />
                    <line x1="34.5" y1="54.5" x2="32" y2="58" stroke={accent} strokeWidth="5" strokeLinecap="round" />
                    <circle cx="29" cy="63" r="6.5" fill="#ffffff" stroke={outline} strokeWidth="3" />

                    {/* Legs mid-stride */}
                    <g stroke={outline} strokeWidth="4" strokeLinecap="round">
                        <line x1="46" y1="90" x2="38" y2="103" />
                        <line x1="54" y1="90" x2="64" y2="102" />
                    </g>

                    {/* Sneakers, toes pointing right */}
                    <g stroke={outline} strokeWidth="3">
                        <ellipse cx="39" cy="112" rx="11" ry="3" fill="#ffffff" />
                        <ellipse cx="65" cy="112" rx="11" ry="3" fill="#ffffff" />
                        <path d="M28 110 Q28 101 37 101 Q47 101 50 108 L50 110 Z" fill={accent} />
                        <path d="M54 110 Q54 101 63 101 Q73 101 76 108 L76 110 Z" fill={accent} />
                    </g>

                    {/* Crust and narrower slice */}
                    <rect x="28" y="16" width="44" height="18" rx="9" fill="#e0a24a" stroke={outline} strokeWidth="3" />
                    <path
                        d="M31 31 Q50 38 69 31 L54 90 Q50 97 46 90 Z"
                        fill="#ffd23f" stroke={outline} strokeWidth="3" strokeLinejoin="round"
                    />
                    <g fill="#d93a2b" stroke={outline} strokeWidth="2">
                        <circle cx="38" cy="43" r="5" />
                        <circle cx="60" cy="45" r="5.5" />
                        <circle cx="52" cy="80" r="3" />
                    </g>

                    {/* Face shifted toward the direction he's heading */}
                    <g stroke={outline} strokeWidth="2.5">
                        <ellipse cx="47" cy="54" rx="5.5" ry="8.5" fill="#ffffff" />
                        <ellipse cx="58" cy="54" rx="5" ry="8" fill="#ffffff" />
                    </g>
                    <circle cx="49" cy="56" r="3.5" fill={outline} />
                    <circle cx="60" cy="56" r="3.2" fill={outline} />
                    <circle cx="50.5" cy="54" r="1.3" fill="#ffffff" />
                    <circle cx="61.3" cy="54" r="1.2" fill="#ffffff" />
                    <path d="M47 67 Q53 74 58 66" fill="none" stroke={outline} strokeWidth="2.5" strokeLinecap="round" />

                    {/* Near arm (in front of the body) */}
                    <line x1="60" y1="48" x2="69" y2="60" stroke={outline} strokeWidth="4" strokeLinecap="round" />
                    <line x1="65.5" y1="55.5" x2="68" y2="59" stroke={accent} strokeWidth="5" strokeLinecap="round" />
                    <circle cx="71" cy="63" r="6.5" fill="#ffffff" stroke={outline} strokeWidth="3" />
                </g>
            ) : (
                <>

                    {/* Arms (drawn first so the body covers the shoulders) */}
                    <g stroke={outline} strokeWidth="4" strokeLinecap="round">
                        <line x1="20" y1="48" x2="9" y2="61" />
                        <line x1="80" y1="48" x2="91" y2="61" />
                    </g>
                    {/* Accent wristbands */}
                    <g stroke={accent} strokeWidth="5" strokeLinecap="round">
                        <line x1="13" y1="56.5" x2="11" y2="59" />
                        <line x1="87" y1="56.5" x2="89" y2="59" />
                    </g>
                    {/* White gloves */}
                    <g fill="#ffffff" stroke={outline} strokeWidth="3">
                        <circle cx="7" cy="64" r="6.5" />
                        <circle cx="93" cy="64" r="6.5" />
                    </g>

                    {/* Legs */}
                    <g stroke={outline} strokeWidth="4" strokeLinecap="round">
                        <line x1="44" y1="90" x2="42" y2="104" />
                        <line x1="56" y1="90" x2="58" y2="104" />
                    </g>

                    {/* Sneakers: sole, then colored upper */}
                    <g stroke={outline} strokeWidth="3">
                        <ellipse cx="38" cy="112" rx="10" ry="3" fill="#ffffff" />
                        <ellipse cx="62" cy="112" rx="10" ry="3" fill="#ffffff" />
                        <path d="M29 110 Q29 101 40 101 Q50 102 48 110 Z" fill={accent} />
                        <path d="M71 110 Q71 101 60 101 Q50 102 52 110 Z" fill={accent} />
                    </g>

                    {/* Crust */}
                    <rect x="14" y="16" width="72" height="18" rx="9" fill="#e0a24a" stroke={outline} strokeWidth="3" />

                    {facing === "up" ? (
                        <>
                            {/* Back of the slice: no face, plain underside */}
                            <path
                                d="M18 31 Q50 39 82 31 L55 90 Q50 97 45 90 Z"
                                fill="#e6b45a" stroke={outline} strokeWidth="3" strokeLinejoin="round"
                            />
                            <g fill="#c98f3a" opacity=".55">
                                <circle cx="38" cy="52" r="4" />
                                <circle cx="62" cy="60" r="3.5" />
                                <circle cx="50" cy="77" r="3" />
                            </g>
                        </>
                    ) : (
                        <>
                            {/* Cheese slice */}
                            <path
                                d="M18 31 Q50 39 82 31 L55 90 Q50 97 45 90 Z"
                                fill="#ffd23f" stroke={outline} strokeWidth="3" strokeLinejoin="round"
                            />
                            {/* Pepperoni */}
                            <g fill="#d93a2b" stroke={outline} strokeWidth="2">
                                <circle cx="31" cy="42" r="5.5" />
                                <circle cx="69" cy="43" r="6" />
                                <circle cx="50" cy="84" r="3.5" />
                            </g>

                            {/* Eyes */}
                            <g stroke={outline} strokeWidth="2.5">
                                <ellipse cx="42" cy="54" rx="7" ry="9" fill="#ffffff" />
                                <ellipse cx="58" cy="54" rx="7" ry="9" fill="#ffffff" />
                            </g>
                            <circle cx="43" cy="56" r="4" fill={outline} />
                            <circle cx="57" cy="56" r="4" fill={outline} />
                            <circle cx="44.5" cy="54" r="1.5" fill="#ffffff" />
                            <circle cx="58.5" cy="54" r="1.5" fill="#ffffff" />

                            {/* Smile */}
                            <path d="M43 67 Q50 75 57 67" fill="none" stroke={outline} strokeWidth="2.5" strokeLinecap="round" />
                        </>
                    )}
                </>
            )}
        </svg>
    );

}

export default Pepperoni;