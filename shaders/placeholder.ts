/**
 * Shader source lives here as exported string constants (not separate
 * `.glsl` files) so Turbopack needs no extra loader configuration. Module 2
 * adds the volumetric-fog fragment shader described in the Hero scene
 * spec; this file only documents the convention until then.
 */
export const PLACEHOLDER_SHADER = /* glsl */ `
  void main() {
    gl_FragColor = vec4(1.0);
  }
`;
