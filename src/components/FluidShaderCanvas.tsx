import React, { useEffect, useRef, useState } from 'react';

interface FluidShaderCanvasProps {
  className?: string;
  color1?: string;
  color2?: string;
  color3?: string;
  speed?: number;
  scale?: number;
  swirl?: number;
  swirlIterations?: number;
  distortion?: number;
  shapeScale?: number;
  softness?: number;
  proportion?: number;
  grainOpacity?: number;
}

function parseColor(str: string, fallback: [number, number, number, number]): [number, number, number, number] {
  const s = str.trim();
  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    if (hex.length === 6) hex += 'ff';
    return [
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255,
      parseInt(hex.slice(6, 8), 16) / 255,
    ];
  }
  const rgb = s.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
  return rgb ? [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255, rgb[4] === undefined ? 1 : Number(rgb[4])] : fallback;
}

const vertexSource = `#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_layoutResolution;
uniform float u_scale;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;
uniform float u_grain;
out vec4 fragColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 fraction = fract(p);
  vec2 blend = fraction * fraction * (3.0 - 2.0 * fraction);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), blend.x),
    blend.y
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float centerY = mix(0.5, 0.78, smoothstep(1.0, 2.0, u_resolution.y / u_resolution.x));
  // CSS-space geometry preserves broad folds independently of the GPU pixel budget.
  vec2 p = (uv - vec2(0.5, centerY)) * (0.0005 + 0.006 * u_scale) * u_layoutResolution + 0.5;
  float time = u_time * 0.5;
  float n1 = noise(p + time);
  float n2 = noise(p * 2.0 - time);
  float angle = n1 * 6.28318530718;
  p += 4.0 * u_distortion * n2 * vec2(cos(angle), sin(angle));
  for (int i = 1; i <= 6; i++) {
    if (float(i) > u_swirlIterations) break;
    float f = float(i);
    p.x += u_swirl / f * cos(time + f * 1.5 * p.y);
    p.y += u_swirl / f * cos(time + f * p.x);
  }
  vec2 surface = p * (0.5 + 3.5 * u_shapeScale);
  float shape = 0.5 + 0.5 * sin(surface.x) * cos(surface.y);
  float proportion = clamp(u_proportion, 0.0, 1.0);
  float mixer = shape + 0.48 * sign(proportion - 0.5) * sqrt(abs(proportion - 0.5));
  float edgeWidth = 1.0 - clamp(u_softness, 0.0, 1.0);
  float edgeBlur = 0.012 + 0.015 * u_scale;
  float body = smoothstep(0.35 * edgeWidth, 0.72 - 0.35 * edgeWidth + 0.5 * edgeBlur, mixer);
  float light = smoothstep(0.32 + 0.35 * edgeWidth, 1.0 - 0.35 * edgeWidth + edgeBlur, mixer);
  vec3 color = mix(u_color1.rgb, u_color2.rgb, body);
  color = mix(color, u_color3.rgb, light);
  float sheen = pow(clamp(1.0 - abs(shape - 0.55) * 2.6, 0.0, 1.0), 2.2) * body;
  color += u_color3.rgb * sheen * 0.09;
  float dither = (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx * 1.37) - 1.0) * 0.5;
  color += dither * u_grain * (0.15 + 0.65 * body);
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

export const FluidShaderCanvas: React.FC<FluidShaderCanvasProps> = ({
  className = 'w-full h-full',
  color1 = 'rgb(10, 14, 26)',
  color2 = 'rgb(28, 43, 255)',
  color3 = 'rgb(255, 255, 255)',
  speed = 0.2,
  scale = 0.45,
  swirl = 0.35,
  swirlIterations = 4,
  distortion = 0.0,
  shapeScale = 0.1,
  softness = 0.7,
  proportion = 0.5,
  grainOpacity = 0.026,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contextVersion, setContextVersion] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.style.opacity = '0';
    const gl = canvas.getContext('webgl2', {
      alpha: false, antialias: false, depth: false, stencil: false,
      preserveDrawingBuffer: false, powerPreference: 'low-power',
    });
    if (!gl) {
      console.warn('FluidShaderCanvas: WebGL2 unavailable; using the static gradient background.');
      return;
    }

    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) {
        console.error('FluidShaderCanvas: shader allocation failed.');
        return null;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('FluidShaderCanvas: shader compilation failed.', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vs = createShader(gl.VERTEX_SHADER, vertexSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    const dispose = () => {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
    };
    if (!vs || !fs || !program || !vao || !buffer) {
      console.error('FluidShaderCanvas: GPU initialization failed; using the static gradient background.');
      dispose();
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('FluidShaderCanvas: program link failed.', gl.getProgramInfoLog(program));
      dispose();
      return;
    }
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    for (const [name, value] of Object.entries({
      u_scale: scale, u_proportion: proportion, u_softness: softness,
      u_shapeScale: shapeScale, u_distortion: distortion, u_swirl: swirl,
      u_swirlIterations: Math.min(6, swirlIterations), u_grain: grainOpacity,
    })) gl.uniform1f(uniform(name), value);
    gl.uniform4fv(uniform('u_color1'), parseColor(color1, [0.02, 0.03, 0.02, 1]));
    gl.uniform4fv(uniform('u_color2'), parseColor(color2, [0.05, 0.4, 0.25, 1]));
    gl.uniform4fv(uniform('u_color3'), parseColor(color3, [0.75, 1, 0.85, 1]));
    const timeUniform = uniform('u_time');
    const resolutionUniform = uniform('u_resolution');
    const layoutResolutionUniform = uniform('u_layoutResolution');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactViewport = window.matchMedia('(max-width: 640px)');
    const saveData = 'connection' in navigator && typeof navigator.connection === 'object'
      && navigator.connection !== null && 'saveData' in navigator.connection && navigator.connection.saveData === true;
    const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || saveData;
    const rect = canvas.getBoundingClientRect();
    let inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
    let frameId: number | null = null;
    let frameInterval = 1000 / 30;
    let lastFrameTime = 0;
    let lastDrawTime = 0;
    let totalTime = 0;
    let needsDraw = true;
    let contextLost = false;
    let presented = false;
    let layoutWidth = 0;
    let layoutHeight = 0;

    const draw = () => {
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(timeUniform, totalTime);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!presented) {
        canvas.style.opacity = '1';
        presented = true;
      }
      needsDraw = false;
    };
    const canDraw = () => inViewport && !document.hidden && !contextLost;
    const canAnimate = () => canDraw() && !motionPreference.matches && !saveData;
    const stopLoop = () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
    };
    const runLoop = (now: number) => {
      frameId = null;
      if (!canAnimate()) return;
      const elapsed = now - lastFrameTime;
      if (elapsed >= frameInterval) {
        totalTime += Math.min((now - lastDrawTime) / 1000, 0.1) * speed;
        lastDrawTime = now;
        lastFrameTime = now - (elapsed % frameInterval);
        draw();
      }
      frameId = requestAnimationFrame(runLoop);
    };
    const syncPlayback = () => {
      if (canDraw() && needsDraw) draw();
      if (!canAnimate()) {
        stopLoop();
      } else if (frameId === null) {
        lastFrameTime = lastDrawTime = performance.now();
        frameId = requestAnimationFrame(runLoop);
      }
    };
    const handleResize = () => {
      if (contextLost) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const constrained = lowPower || compactViewport.matches;
      const pixelBudget = constrained ? 300_000 : 600_000;
      const ratio = Math.min(1, (constrained ? 900 : 1600) / width, Math.sqrt(pixelBudget / (width * height)));
      const bufferWidth = Math.max(1, Math.floor(width * ratio));
      const bufferHeight = Math.max(1, Math.floor(height * ratio));
      frameInterval = 1000 / (constrained ? 24 : 30);
      const changed = canvas.width !== bufferWidth || canvas.height !== bufferHeight;
      if (changed) {
        canvas.width = bufferWidth;
        canvas.height = bufferHeight;
        canvas.style.opacity = '0';
        presented = false;
      }
      // Program uniforms must be initialized even when the canvas size is unchanged.
      gl.useProgram(program);
      gl.viewport(0, 0, bufferWidth, bufferHeight);
      gl.uniform2f(resolutionUniform, bufferWidth, bufferHeight);
      gl.uniform2f(layoutResolutionUniform, width, height);
      needsDraw ||= changed || width !== layoutWidth || height !== layoutHeight;
      layoutWidth = width;
      layoutHeight = height;
      syncPlayback();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.01 });
    const resizeObserver = new ResizeObserver(handleResize);
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stopLoop();
      canvas.style.opacity = '0';
      console.warn('FluidShaderCanvas: WebGL context lost; using the static gradient background.');
    };
    const handleContextRestored = () => setContextVersion(value => value + 1);
    handleResize();
    observer.observe(canvas);
    resizeObserver.observe(canvas);
    document.addEventListener('visibilitychange', syncPlayback);
    motionPreference.addEventListener('change', syncPlayback);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      motionPreference.removeEventListener('change', syncPlayback);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      if (!contextLost) dispose();
    };
  }, [color1, color2, color3, speed, scale, swirl, swirlIterations, distortion, shapeScale, softness, proportion, grainOpacity, contextVersion]);

  return (
    <div className={`relative overflow-hidden pointer-events-none ${className}`}
      style={{ background: `radial-gradient(ellipse at 75% 30%, ${color2} 0%, ${color1} 75%)` }}>
      <canvas ref={canvasRef} className="w-full h-full block" style={{ opacity: 0 }} />
    </div>
  );
};
