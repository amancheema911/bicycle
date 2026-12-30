type KineticTypographyProps = {
  top: string;
  bottom: string;
};

export function KineticTypography({ top, bottom }: KineticTypographyProps) {
  return (
    <h2 id="kinetic-heading" className="kinetic-heading" data-kinetic="heading">
      <span className="kinetic-heading__line" data-kinetic="line-top">
        {top}
      </span>
      <span className="kinetic-heading__line kinetic-heading__line--accent" data-kinetic="line-bottom">
        {bottom}
      </span>
    </h2>
  );
}
