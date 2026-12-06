// stroke icons, 24-grid; decorative unless the caller labels the button
const Icon = ({ d, size = 18, width = 2, children, ...rest }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" {...rest}>
    {d && <path d={d} />}{children}
  </svg>
)
export const Tag = (p) => <Icon {...p} d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"><circle cx="7.5" cy="7.5" r="1.5" /></Icon>
export const Pin = (p) => <Icon {...p} d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"><circle cx="12" cy="10" r="3" /></Icon>
export const Chevron = (p) => <Icon {...p} d="m6 9 6 6 6-6" />
export const Back = (p) => <Icon {...p} d="m15 18-6-6 6-6" />
export const Search = (p) => <Icon {...p} d="m20 20-3.5-3.5"><circle cx="11" cy="11" r="7" /></Icon>
export const Plus = (p) => <Icon {...p} d="M12 5v14M5 12h14" />
export const Minus = (p) => <Icon {...p} d="M5 12h14" />
export const Check = (p) => <Icon {...p} d="m5 12 5 5 9-10" />
export const X = (p) => <Icon {...p} d="M6 6l12 12M18 6 6 18" />
export const Store = (p) => <Icon {...p} d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6" />
export const Locate = (p) => <Icon {...p} d="M12 2v3M12 19v3M2 12h3M19 12h3"><circle cx="12" cy="12" r="3" /></Icon>
export const Monitor = (p) => <Icon {...p} d="M8 20h8M12 16v4"><rect x="3" y="4" width="18" height="12" rx="2" /></Icon>
export const Sun = (p) => <Icon {...p} d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"><circle cx="12" cy="12" r="4" /></Icon>
export const Moon = (p) => <Icon {...p} d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
