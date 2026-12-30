import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type CommonProps = {
  children: ReactNode;
  className?: string;
  cursorLabel?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { children, className = "", cursorLabel = "EXPLORE", ...rest } = props;
  const classes = `vixen-btn ${className}`.trim();

  if ("href" in props && props.href) {
    const { href, ...anchorRest } = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        href={href}
        className={classes}
        data-cursor={cursorLabel}
        {...anchorRest}
      >
        <span className="vixen-btn__indicator" aria-hidden="true" />
        <span>{children}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      data-cursor={cursorLabel}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      <span className="vixen-btn__indicator" aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}
