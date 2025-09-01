export function Logo({className}: {className?: string}) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className ?? "text-primary"}
    >
      <path
        d="M16 3.5L3.5 10V22L16 28.5L28.5 22V10L16 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 17.5C18.4853 17.5 20.5 15.4853 20.5 13C20.5 10.5147 18.4853 8.5 16 8.5C13.5147 8.5 11.5 10.5147 11.5 13C11.5 15.4853 13.5147 17.5 16 17.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 19.5L16 23.5L23 19.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
