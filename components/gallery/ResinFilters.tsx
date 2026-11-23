/**
 * The displacement filters the gallery's "resin" uses, defined once and shared
 * by every tile that references them. Two strengths rather than one per tile:
 * a filter instance per image is what makes this effect expensive, and the
 * whole grid only ever needs "still liquid" and "almost set".
 */
export default function ResinFilters() {
  return (
    <svg className="resinDefs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        <filter id="resin-liquid" x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="2" seed="7" result="n">
            <animate
              attributeName="baseFrequency"
              dur="14s"
              values="0.009 0.016; 0.015 0.009; 0.009 0.016"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        <filter id="resin-setting" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" result="n">
            <animate
              attributeName="baseFrequency"
              dur="9s"
              values="0.012 0.02; 0.02 0.013; 0.012 0.02"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
