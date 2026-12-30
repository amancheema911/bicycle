type TechnicalLabelProps = {
  children: string;
  className?: string;
};

export function TechnicalLabel({
  children,
  className = "",
}: TechnicalLabelProps) {
  return (
    <p className={`technical-label ${className}`.trim()}>{children}</p>
  );
}
