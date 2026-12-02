import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 18, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...rest,
  };
}

export function EyeOff(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 4l16 16" />
      <path d="M9.9 5.2A10.6 10.6 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a18 18 0 0 1-3.3 4.1" />
      <path d="M6.2 7.4A17.4 17.4 0 0 0 2 12s3.5 6.5 10 6.5a10.4 10.4 0 0 0 3.4-.6" />
      <path d="M10.1 10.2a2.8 2.8 0 0 0 3.8 3.9" />
    </svg>
  );
}

export function LogOut(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
      <path d="M15 8l4 4-4 4" />
      <path d="M19 12H9" />
    </svg>
  );
}
