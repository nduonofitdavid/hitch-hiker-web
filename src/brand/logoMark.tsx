// Reserved branding, not under the Apache License: see BRANDING.md.
// The brand mark, drawn in the surrounding text colour.
const LogoMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 316 228" fill="currentColor" className={className} aria-hidden="true">
    <path d="M82 0H148C163 0 175 12 175 27C175 42 163 54 148 54H82C66.5 54 54 66.5 54 82V120C54 134.9 41.9 147 27 147C12.1 147 0 134.9 0 120V82C0 36.7 36.7 0 82 0Z" />
    <path d="M158 148C176.778 148 192 132.778 192 114C192 95.2223 176.778 80 158 80C139.222 80 124 95.2223 124 114C124 132.778 139.222 148 158 148Z" />
    <path d="M234 228H168C153 228 141 216 141 201C141 186 153 174 168 174H234C249.5 174 262 161.5 262 146V108C262 93.1 274.1 81 289 81C303.9 81 316 93.1 316 108V146C316 191.3 279.3 228 234 228Z" />
  </svg>
);

export default LogoMark;
