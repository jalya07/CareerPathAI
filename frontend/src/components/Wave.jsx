/** Фиолетовая волна из дизайна (правый верхний угол) */
export default function Wave({ className, id = 'wave' }) {
    return (
        <svg className={className} aria-hidden="true" viewBox="0 0 720 300" preserveAspectRatio="none">
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" style={{ stopColor: 'var(--primary)', stopOpacity: 0.05 }} />
                    <stop offset=".5" style={{ stopColor: 'var(--primary)', stopOpacity: 0.75 }} />
                    <stop offset="1" style={{ stopColor: 'var(--soft)', stopOpacity: 0.2 }} />
                </linearGradient>
            </defs>
            <path d="M0 250C130 70 230 290 370 150S590 50 720 100V0H250C170 70 70 140 0 250Z" fill={`url(#${id})`} />
            <path d="M70 280C200 140 310 260 440 170S620 120 720 170V300Z" style={{ fill: 'var(--soft)' }} opacity=".55" />
            <path d="M0 230C140 110 270 240 400 120S600 70 720 80" fill="none"
                  style={{ stroke: 'var(--primary)' }} strokeOpacity=".6" strokeWidth="2" />
        </svg>
    );
}