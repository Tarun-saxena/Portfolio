import React from "react";

export interface StageFrameProps {
  children: React.ReactNode;
  caption?: React.ReactNode;
  controls?: React.ReactNode;
  className?: string;
  stageClassName?: string;
}

export function StageFrame({
  children,
  caption,
  controls,
  className,
  stageClassName = "h-[170px]",
}: StageFrameProps) {
  const wrapperClass = className ? `relative w-full ${className}` : "relative w-full";

  return (
    <div className={wrapperClass}>
      <div className={`${stageClassName} w-full rounded-xl stage-dots relative overflow-hidden`}>
        {children}
      </div>

      {(controls || caption) && (
        <aside className="hidden min-[1100px]:block absolute left-[calc(100%+24px)] top-0 w-[210px] text-[0.8rem] leading-snug text-[var(--color-text-muted)]">
          {controls && <div className={caption ? "mb-2.5" : undefined}>{controls}</div>}
          {caption && <div>{caption}</div>}
        </aside>
      )}

      {controls && (
        <div className="min-[1100px]:hidden mt-2 text-[0.8rem] leading-snug text-[var(--color-text-muted)]">
          {controls}
        </div>
      )}
    </div>
  );
}

export default StageFrame;
