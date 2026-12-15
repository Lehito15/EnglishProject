/** Map pin with a graduation cap, as on the flyers. */
export function Logo({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 76" className={className} aria-hidden fill="currentColor">
      <path d="M32 2 60 13 32 24 4 13Z" />
      <path d="M53 15.5v10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="53" cy="27" r="2.6" />
      <path
        fillRule="evenodd"
        d="M32 74C20 61 11 50 11 39a21 21 0 0 1 42 0c0 11-9 22-21 35Zm0-24a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm0-6a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"
      />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`block font-extrabold leading-[1.05] tracking-tight ${className}`}>
      Smart Study
      <br />
      Space Finder
    </span>
  )
}
