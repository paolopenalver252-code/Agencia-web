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
  uniform float uTime;
  varying float vOpacity;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * aSpeed + aPhase) * 0.4;
    pos.y += cos(uTime * aSpeed * 0.8 + aPhase) * 0.3;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (90.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    vOpacity = aOpacity;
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
