/**
 * Background particle field shader (Module 2). Per-particle size
 * attenuates with camera distance and a slow phase-based drift keeps every
 * particle moving independently — "never move together."
 */
export const particlesVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aOpacity;
  attribute float aDepth; // 0 = near, 1 = far — Module 9 parallax input
  uniform float uTime;
  uniform float uBurst;
  uniform float uScrollProgress;
  uniform float uScrollVel;
  uniform float uOpening; // Module 10: 0 → 1 fade-in on mount
  varying float vOpacity;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * aSpeed + aPhase) * 0.4;
    pos.y += cos(uTime * aSpeed * 0.8 + aPhase) * 0.3;
    // Module 9: real per-particle depth parallax — near particles (aDepth
    // near 0) drift noticeably on scroll, far ones (aDepth near 1) barely
    // move, exactly the "objects closer move more" rule, driven by each
    // particle's own depth rather than a flat layer-wide translateY.
    pos.y += uScrollProgress * (1.0 - aDepth) * 1.6;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float vel = min(abs(uScrollVel), 1.0);
    gl_PointSize = aSize * (90.0 / -mvPosition.z) * (1.0 + uBurst * 0.35 + vel * 0.2);
    gl_Position = projectionMatrix * mvPosition;
    vOpacity = aOpacity * (1.0 + uBurst * 0.6 + vel * 0.3) * uOpening;
  }
`;

export const particlesFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vOpacity;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float falloff = smoothstep(0.5, 0.0, length(uv));
    gl_FragColor = vec4(uColor, falloff * vOpacity);
  }
`;
