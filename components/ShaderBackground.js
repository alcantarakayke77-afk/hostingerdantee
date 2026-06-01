'use client';

import { useEffect, useRef } from 'react';

/**
 * Lightweight WebGL fragment-shader background.
 * Renders a slow, flowing aurora of orange/amber over near-black using
 * domain-warped fractal noise. Pure GLSL, no dependencies. Falls back to a
 * CSS gradient (via .shaderFallback) if WebGL is unavailable, and respects
 * prefers-reduced-motion by freezing time.
 */
export default function ShaderBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      canvas.style.display = 'none';
      return; // CSS fallback layer remains visible
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vertSrc = `
      attribute vec2 aPos;
      void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
    `;

    const fragSrc = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uTime;

      // hash + value noise
      float hash(vec2 p){
        p = fract(p * vec2(123.34, 345.45));
        p += dot(p, p + 34.345);
        return fract(p.x * p.y);
      }
      float noise(vec2 p){
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0;
        float amp = 0.5;
        for(int i = 0; i < 6; i++){
          v += amp * noise(p);
          p *= 2.02;
          amp *= 0.5;
        }
        return v;
      }

      void main(){
        vec2 uv = gl_FragCoord.xy / uRes.xy;
        vec2 p = uv;
        p.x *= uRes.x / uRes.y;

        float t = uTime * 0.04;

        // domain warp
        vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, -t)));
        vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.5),
                      fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.5));
        float f = fbm(p + 2.5 * r);

        // base near-black with subtle blue
        vec3 base = vec3(0.024, 0.024, 0.039);

        // orange signal palette
        vec3 amber = vec3(1.0, 0.42, 0.05);
        vec3 deep  = vec3(0.55, 0.14, 0.02);
        vec3 ember = vec3(1.0, 0.62, 0.22);

        float glow = smoothstep(0.35, 0.95, f);
        vec3 col = base;
        col = mix(col, deep, glow * 0.7);
        col = mix(col, amber, pow(glow, 2.0) * 0.65);
        col += ember * pow(max(0.0, r.x), 3.0) * 0.18;

        // radial vignette — concentrate light toward top
        float vig = smoothstep(1.25, 0.1, length(uv - vec2(0.5, 1.05)));
        col *= mix(0.55, 1.0, vig);

        // gentle top bloom
        col += amber * smoothstep(0.85, 0.0, uv.y) * 0.05;

        // subtle grain
        float g = hash(gl_FragCoord.xy + uTime) * 0.03;
        col += g - 0.015;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('shader compile error', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      canvas.style.display = 'none';
      return;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = 'none';
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    let raf = 0;
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.5);

    function resize() {
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    const start = performance.now();
    function frame(now) {
      resize();
      const t = reduced ? 8.0 : (now - start) / 1000;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) raf = requestAnimationFrame(frame);
    }

    resize();
    if (reduced) {
      frame(start);
    } else {
      raf = requestAnimationFrame(frame);
    }

    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div className="shaderRoot" aria-hidden>
      <div className="shaderFallback" />
      <canvas ref={canvasRef} className="shaderCanvas" />
      <div className="shaderVeil" />
    </div>
  );
}
