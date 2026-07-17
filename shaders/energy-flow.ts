/**
 * Energy pulse shader (Module 6). Same soft radial-falloff language as
 * shaders/particles.ts, but size/opacity are driven per-point every frame
 * (segment progress, arrival glow, mouse-proximity nudge) instead of being
 * fixed at spawn — what actually produces "softly illuminates while
 * passing, fades naturally" rather than a flat glowing dot.
 */
export const energyFlowVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aOpacity;
  varying float vOpacity;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (140.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    vOpacity = aOpacity;
  }
`;

export const energyFlowFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpening; // Module 10: 0 → 1 fade-in on mount
  varying float vOpacity;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = smoothstep(0.5, 0.0, d);
    float halo = smoothstep(0.5, 0.15, d) * 0.35;
    gl_FragColor = vec4(uColor, (core + halo) * vOpacity * uOpening);
  }
`;
