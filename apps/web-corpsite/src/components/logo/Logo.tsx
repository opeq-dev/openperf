interface LogoProps {
  className?: string;
}

export const Logo = ({ className }: LogoProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="currentColor"
    viewBox="0 0 40 40"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M6 0H32.379A1.5 1.5 0 0 1 33.439 2.561L25.534 10.466A1.5 1.5 0 0 1 23.89 10.787A10 10 0 1 0 29.213 16.11A1.5 1.5 0 0 1 29.534 14.466L37.439 6.561A1.5 1.5 0 0 1 40 7.621V34A6 6 0 0 1 34 40H6A6 6 0 0 1 0 34V6A6 6 0 0 1 6 0Z" />
  </svg>
);
