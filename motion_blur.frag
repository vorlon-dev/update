// Radial "zoom" motion blur used by the container-reveal transitions
// (home button -> Settings / Listen together).
//
// Applied through ImageFilter.shader, so Flutter supplies:
//   * sampler2D uTexture  - the pixels of the widget being filtered
//   * vec2 uSize          - the first two float uniforms (width, height)
// Only uAmount is set from Dart (float index 2).
//
// uAmount is the blur length as a fraction of each pixel's distance to the
// centre of the card (0 = off, ~0.08 = strong). Pixels near the edges smear
// the most, the middle stays sharp, so a growing card feels like it is
// moving fast instead of just fading.

#version 460 core
#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform float uAmount;
uniform sampler2D uTexture;

out vec4 fragColor;

void main() {
  vec2 frag = FlutterFragCoord().xy;

  if (uAmount < 0.0005) {
    fragColor = texture(uTexture, frag / uSize);
    return;
  }

  vec2 toCenter = uSize * 0.5 - frag;

  const int TAPS = 12;
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (int i = 0; i < TAPS; i++) {
    float t = float(i) / float(TAPS - 1) - 0.5;      // -0.5 .. 0.5
    vec2 p = frag + toCenter * (t * uAmount);
    p = clamp(p, vec2(0.5), uSize - vec2(0.5));
    float w = 1.0 - abs(t) * 1.4;                    // soft tent weight
    acc += texture(uTexture, p / uSize) * w;
    wsum += w;
  }
  fragColor = acc / wsum;
}
