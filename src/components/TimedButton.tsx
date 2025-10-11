type Props = {
  onClick: () => void;
  progress: number;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  style?: React.CSSProperties;
};

export default function TimedButton({
  onClick,
  progress,
  children,
  variant = "secondary",
  className = "",
  style = {},
}: Props) {
  const buttonClass = variant === "primary" ? "button" : "button-secondary";

  return (
    <button
      className={`${buttonClass} timed-button ${className}`}
      onClick={onClick}
      style={{
        ...style,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <span
        className="timed-button-fill"
        style={{
          width: `${progress}%`,
        }}
      />
      <span className="timed-button-content">{children}</span>
    </button>
  );
}