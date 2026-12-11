// ZenMusic · Sketch Bloom — graphite pencil sketch of the album cover.
// Sobel outlines + two-direction hatching driven by tone + paper grain.
#version 460 core
#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform sampler2D uTex;

out vec4 fragColor;

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float L(vec2 uv) { return lum(texture(uTex, clamp(uv, vec2(0.0), vec2(1.0))).rgb); }

void main() {
  vec2 fc = FlutterFragCoord().xy;
  vec2 uv = fc / uSize;
  vec2 px = 1.6 / uSize;

  float tl = L(uv + vec2(-px.x, -px.y));
  float t  = L(uv + vec2(0.0,   -px.y));
  float tr = L(uv + vec2( px.x, -px.y));
  float l  = L(uv + vec2(-px.x, 0.0));
  float c  = L(uv);
  float r  = L(uv + vec2( px.x, 0.0));
  float bl = L(uv + vec2(-px.x,  px.y));
  float b  = L(uv + vec2(0.0,    px.y));
  float br = L(uv + vec2( px.x,  px.y));

  float gx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
  float gy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);
  float edge = sqrt(gx * gx + gy * gy);

  // slightly smoothed tone so hatching follows shapes, not noise
  float g = (c * 4.0 + l + r + t + b) / 8.0;

  float line = smoothstep(0.10, 0.60, edge * 2.0);
  float d1 = sin((fc.x + fc.y) * 1.9);
  float d2 = sin((fc.x - fc.y) * 1.9);
  float h1 = smoothstep(0.55, 0.95, d1) * smoothstep(0.78, 0.30, g);
  float h2 = smoothstep(0.55, 0.95, d2) * smoothstep(0.36, 0.06, g);
  float grain = hash(floor(fc)) * 0.07;

  vec3 paper = mix(vec3(0.16, 0.18, 0.22), vec3(0.76, 0.79, 0.84), pow(g, 0.85));
  vec3 col = paper - line * 0.50 - h1 * 0.22 - h2 * 0.20 + grain - 0.04;
  // bright pencil highlights where outlines run through light areas
  col += line * smoothstep(0.50, 0.90, g) * 0.60;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
