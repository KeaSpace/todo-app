interface LoadingBarsProps {
  bars?: number;
  height?: number;
  width?: number;
  color?: string;
  pulseColor?: string;
  /** Fullscreen overlay — covers the whole viewport */
  fullscreen?: boolean;
  label?: string;
  className?: string;
}

export function LoadingBars({
  bars = 4,
  height = 100,
  width = 15,
  color = "#fff",
  pulseColor = "#ff6600",
  fullscreen = false,
  label = "Loading",
  className = "",
}: LoadingBarsProps) {
  const gap = 8;
  const totalWidth = bars * width + (bars - 1) * gap;

  const barsContent = (
    <div
      role="status"
      aria-label={label}
      aria-live="polite"
      className="flex items-center"
      style={{
        width: `${totalWidth}px`,
        height: `${height}px`,
        gap: `${gap}px`,
        ["--loading-bar-color" as string]: color,
        ["--loading-bar-pulse" as string]: pulseColor,
      }}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="block h-full"
          style={{
            width: `${width}px`,
            backgroundColor: color,
            animation: "loading-bars 1.5s ease-in-out infinite",
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="status"
        aria-label={label}
        aria-live="polite"
        className={`
          fixed inset-0 z-[9999]
          flex items-center justify-center
          bg-black/70 backdrop-blur-sm
          ${className}
        `}
      >
        {barsContent}
      </div>
    );
  }

  return (
    <section
      className={`
        flex items-center justify-center
        w-full py-8
        ${className}
      `}
    >
      {barsContent}
    </section>
  );
}