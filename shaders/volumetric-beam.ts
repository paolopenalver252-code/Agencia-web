/**
 * A soft elongated light beam — not a laser. Falls off radially across
 * its width and along its length, so it only reads as a faint column of
 * light, visible mainly where it passes through the fog.
 */
export const beamVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const beamFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float widthFalloff = smoothstep(0.5, 0.0, abs(vUv.x - 0.5));
    float lengthFalloff = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
    gl_FragColor = vec4(uColor, widthFalloff * lengthFalloff * uOpacity);
  }
`;
