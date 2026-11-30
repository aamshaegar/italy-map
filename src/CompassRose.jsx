// Decorative compass rose drawn in sepia ink.
export default function CompassRose({ className = "" }) {
    const ink = "#3b2412";
    return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
            <circle cx="50" cy="50" r="34" fill="none" stroke={ink} strokeWidth="1" opacity="0.7" />
            <circle cx="50" cy="50" r="30" fill="none" stroke={ink} strokeWidth="0.5" strokeDasharray="1.5 2.5" opacity="0.7" />
            {/* diagonal points */}
            <g fill="#d9c49b" stroke={ink} strokeWidth="0.8">
                {[45, 135, 225, 315].map((angle) => (
                    <path key={angle} d="M50 50 L54 46 L50 26 L46 46 Z" transform={`rotate(${angle} 50 50)`} />
                ))}
            </g>
            {/* main points: one half dark, one half light, as on engraved maps */}
            {[0, 90, 180, 270].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 50 50)`} stroke={ink} strokeWidth="0.8">
                    <path d="M50 50 L50 12 L44 44 Z" fill="#ecdcb4" />
                    <path d="M50 50 L50 12 L56 44 Z" fill={angle === 0 ? "#7d0c0c" : ink} />
                </g>
            ))}
            <circle cx="50" cy="50" r="3" fill="#d9b886" stroke={ink} strokeWidth="0.8" />
            <text x="50" y="8" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}
                style={{ fontFamily: "var(--italy-map-title-font, Georgia, serif)" }}>N</text>
        </svg>
    );
}
