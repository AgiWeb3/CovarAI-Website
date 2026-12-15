import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { FluidShaderCanvas } from '../../src/components/FluidShaderCanvas';

export async function verifyFluidShaderInitialization() {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:0;left:0;width:300px;height:150px;z-index:100';
  document.body.append(container);
  const root = createRoot(container);
  const frames = [];
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const gl = originalGetContext.apply(this, args);
    if (args[0] === 'webgl2' && gl && container.contains(this) && !frames.some(frame => frame.gl === gl)) {
      const frame = { gl, draws: 0, resolution: [], layoutResolution: [], ratio: 0, pixel: [] };
      frames.push(frame);
      const draw = gl.drawArrays.bind(gl);
      gl.drawArrays = (...drawArgs) => {
        draw(...drawArgs);
        const program = gl.getParameter(gl.CURRENT_PROGRAM);
        frame.resolution = Array.from(gl.getUniform(program, gl.getUniformLocation(program, 'u_resolution')));
        frame.layoutResolution = Array.from(gl.getUniform(program, gl.getUniformLocation(program, 'u_layoutResolution')));
        frame.ratio = this.width / this.clientWidth;
        const pixel = new Uint8Array(4);
        gl.readPixels(150, 75, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        frame.pixel = Array.from(pixel);
        frame.draws++;
      };
    }

    return gl;
  };
  const waitForFrame = async (after, expectedWidth, expectedLayoutWidth) => {
    const deadline = performance.now() + 3000;
    while ((frames.at(-1)?.draws ?? 0) <= after ||
      (expectedWidth && frames.at(-1)?.resolution[0] !== expectedWidth) ||
      (expectedLayoutWidth && frames.at(-1)?.layoutResolution[0] !== expectedLayoutWidth)) {
      if (performance.now() > deadline) throw new Error('Shader did not render a frame');
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    const frame = frames.at(-1);
    const canvas = container.querySelector('canvas');
    if (frame.resolution[0] !== canvas.width || frame.resolution[1] !== canvas.height || frame.ratio <= 0) {
      throw new Error(`Uninitialized shader dimensions: ${JSON.stringify(frame.resolution)}, ratio ${frame.ratio}`);
    }
    if (frame.layoutResolution[0] !== canvas.clientWidth || frame.layoutResolution[1] !== canvas.clientHeight) {
      throw new Error(`Shader folds do not match the CSS layout: ${JSON.stringify(frame.layoutResolution)}`);
    }
    if (frame.pixel[3] !== 255 || Math.max(...frame.pixel.slice(0, 3)) < 10) {
      throw new Error(`Shader rendered a blank pixel: ${JSON.stringify(frame.pixel)}`);
    }
  };
  const render = (strict, speed) => {
    const shader = React.createElement(FluidShaderCanvas, { speed });
    flushSync(() => root.render(strict ? React.createElement(StrictMode, null, shader) : shader));
  };
  try {
    // The default canvas size already matches the layout, even on a production mount.
    render(false, 0.35);
    await waitForFrame(0);
    flushSync(() => root.render(null));
    render(true, 0.35);
    await waitForFrame(0);
    const before = frames.at(-1).draws;
    render(true, 0.5);
    await waitForFrame(before);
    container.style.width = '360px';
    const beforeResize = frames.at(-1).draws;
    await waitForFrame(beforeResize, 360);
    container.style.width = '2000px';
    container.style.height = '1000px';
    const beforeLargeResize = frames.at(-1).draws;
    await waitForFrame(beforeLargeResize, undefined, 2000);
    const bufferSize = [...frames.at(-1).resolution];
    container.style.width = '2200px';
    container.style.height = '1100px';
    const beforeLayoutResize = frames.at(-1).draws;
    await waitForFrame(beforeLayoutResize, bufferSize[0], 2200);
    if (frames.at(-1).resolution[1] !== bufferSize[1]) throw new Error('The same-buffer fixture changed its pixel budget');
    container.style.width = '360px';
    container.style.height = '150px';
    const beforeReset = frames.at(-1).draws;
    await waitForFrame(beforeReset, 360);
    const extension = frames.at(-1).gl.getExtension('WEBGL_lose_context');
    if (!extension) throw new Error('Context restoration check requires WEBGL_lose_context');
    extension.loseContext();
    await new Promise(resolve => setTimeout(resolve, 150));
    if (container.querySelector('canvas').style.opacity !== '0') throw new Error('Context loss did not reveal the fallback');
    const beforeRestore = frames.at(-1).draws;
    extension.restoreContext();
    await waitForFrame(beforeRestore, 360);
    flushSync(() => root.render(null));
    HTMLCanvasElement.prototype.getContext = function (...args) {
      return args[0] === 'webgl2' ? null : originalGetContext.apply(this, args);
    };
    render(false, 0.35);
    if (!getComputedStyle(container.firstElementChild).backgroundImage.includes('radial-gradient')) {
      throw new Error('Missing visible fallback when WebGL2 is unavailable');
    }
    return { passed: ['default-size mount', 'StrictMode remount', 'same-size effect restart', 'element resize',
      'CSS resize with unchanged pixel-budget buffer', 'context loss/restoration', 'WebGL2 unavailable'], pixel: frames.at(-1).pixel };
  } finally {
    root.unmount();
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    container.remove();
  }
}

export async function verifyFluidShaderPlayback() {
  const canvas = document.querySelector('main canvas');
  if (!canvas) throw new Error('Open the homepage before running the shader playback check');
  const gl = canvas.getContext('webgl2');
  if (!gl) throw new Error('WebGL2 is required for the playback check');
  const originalDraw = gl.drawArrays;
  const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden');
  const originalScroll = scrollY;
  let draws = 0;
  const submissions = [];
  gl.drawArrays = function (...args) {
    const start = performance.now();
    originalDraw.apply(this, args);
    submissions.push(performance.now() - start);
    draws++;
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const assertPaused = async label => {
    await wait(150);
    const before = draws;
    await wait(300);
    if (draws !== before) throw new Error(`${label}: shader continued rendering`);
  };
  const assertResumed = async label => {
    const before = draws;
    await wait(300);
    if (draws === before) throw new Error(`${label}: shader did not resume`);
  };
  try {
    scrollTo({ top: 0, behavior: 'instant' });
    await wait(200);
    const before = draws;
    const start = performance.now();
    await wait(1500);
    const fps = (draws - before) / ((performance.now() - start) / 1000);
    const constrained = innerWidth <= 640 || (navigator.hardwareConcurrency || 4) <= 4;
    if (fps <= 0 || fps > (constrained ? 24 : 30) + 1) throw new Error(`Unexpected shader draw rate: ${fps}`);
    const pixels = canvas.width * canvas.height;
    if (pixels > (constrained ? 300_000 : 600_000)) throw new Error(`Shader exceeded its pixel budget: ${pixels}`);
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await assertPaused('Offscreen');
    scrollTo({ top: 0, behavior: 'instant' });
    await assertResumed('Return to hero');
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await assertPaused('Hidden document fixture');
    if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor);
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    await assertResumed('Visible document fixture');
    submissions.sort((a, b) => a - b);
    return {
      passed: ['frame-rate cap', 'pixel budget', 'offscreen pause/resume', 'visibility pause/resume'],
      fps: Number(fps.toFixed(1)), pixels,
      submissionP95Ms: submissions[Math.floor(submissions.length * 0.95)],
    };
  } finally {
    gl.drawArrays = originalDraw;
    if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor);
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    scrollTo({ top: originalScroll, behavior: 'instant' });
  }
}

export async function verifySecretFlowPlayback() {
  const flow = document.querySelector('aside[data-stage]');
  if (!flow) throw new Error('Open the homepage before checking the inference diagram');
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) {
    throw new Error('Autoplay check requires a visible page with motion enabled');
  }
  const buttons = [...flow.querySelectorAll('button[aria-controls]')];
  const playback = flow.querySelector('button[aria-label]');
  if (buttons.length !== 3 || !playback) throw new Error('Missing inference stage or playback controls');
  const originalScroll = scrollY;
  const originalFocus = document.activeElement;
  const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const stage = () => Number(flow.dataset.stage);
  const select = async index => {
    buttons[index].click();
    await wait(50);
    const description = document.getElementById(buttons[index].getAttribute('aria-controls'));
    if (stage() !== index || buttons[index].getAttribute('aria-pressed') !== 'true' ||
        !description || getComputedStyle(description).visibility !== 'visible') {
      throw new Error(`Inference stage ${index} did not become active`);
    }
  };
  const assertPaused = async label => {
    await wait(200);
    const before = stage();
    await wait(3700);
    if (stage() !== before) throw new Error(`${label}: inference diagram continued autoplay`);
  };
  try {
    flow.scrollIntoView({ block: 'center', behavior: 'instant' });
    await wait(200);
    const height = flow.getBoundingClientRect().height;
    for (const index of [2, 1, 0]) {
      await select(index);
      if (Math.abs(flow.getBoundingClientRect().height - height) > 1) {
        throw new Error('Inference stage changes shift the layout');
      }
    }
    buttons[1].focus();
    await select(1);
    await assertPaused('Keyboard focus');
    playback.click();
    playback.focus();
    await select(2);
    if (playback.getAttribute('aria-pressed') !== 'true') throw new Error('Pause control did not activate');
    await assertPaused('Explicit pause');
    playback.click();
    await wait(3700);
    if (stage() !== 0 || playback.getAttribute('aria-pressed') !== 'false') {
      throw new Error('Inference diagram did not resume autoplay');
    }
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await assertPaused('Offscreen');
    flow.scrollIntoView({ block: 'center', behavior: 'instant' });
    await wait(200);
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await assertPaused('Hidden document fixture');
    return { passed: ['three selectable stages', 'stable diagram height', 'keyboard focus pause',
      'pause/resume control', 'offscreen pause', 'hidden-document pause'] };
  } finally {
    if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor);
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    if (playback.getAttribute('aria-pressed') === 'true') playback.click();
    if (originalFocus instanceof HTMLElement) originalFocus.focus();
    scrollTo({ top: originalScroll, behavior: 'instant' });
  }
}

export async function verifyFluidShaderMotion() {
  const canvas = document.querySelector('main canvas');
  if (!canvas) throw new Error('Open the homepage before running the shader motion check');
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) {
    throw new Error('Motion check requires a visible page with reduced-motion and Save-Data disabled');
  }
  const gl = canvas.getContext('webgl2');
  if (!gl) throw new Error('WebGL2 is required for the motion check');
  const originalDraw = gl.drawArrays;
  const originalScroll = scrollY;
  let timer;
  try {
    scrollTo({ top: 0, behavior: 'instant' });
    return await new Promise((resolve, reject) => {
      let first;
      let started;
      timer = setTimeout(() => reject(new Error('Shader motion check timed out')), 6000);
      gl.drawArrays = function (...args) {
        originalDraw.apply(this, args);
        const now = performance.now();
        if (first && now - started < 2000) return;
        const rect = canvas.getBoundingClientRect();
        const width = Math.floor((Math.min(rect.right, innerWidth) - Math.max(rect.left, 0)) * canvas.width / rect.width);
        const height = Math.floor((Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0)) * canvas.height / rect.height);
        if (width <= 0 || height <= 0) {
          reject(new Error('Shader must be visible during the motion check'));
          return;
        }
        const x = Math.max(0, Math.floor(-rect.left * canvas.width / rect.width));
        const y = Math.max(0, Math.floor((rect.bottom - Math.min(rect.bottom, innerHeight)) * canvas.height / rect.height));
        const pixels = new Uint8Array(width * height * 4);
        gl.readPixels(x, y, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        if (!first) {
          first = pixels;
          started = now;
          return;
        }
        if (first.length !== pixels.length) {
          reject(new Error('Keep the viewport unchanged during the motion check'));
          return;
        }
        let total = 0;
        let changed = 0;
        let samples = 0;
        for (let i = 0; i < pixels.length; i += 64) {
          const delta = (Math.abs(first[i] - pixels[i]) + Math.abs(first[i + 1] - pixels[i + 1])
            + Math.abs(first[i + 2] - pixels[i + 2])) / 3;
          total += delta;
          changed += delta >= 8;
          samples++;
        }
        const meanRGBDelta = total / samples;
        const changedFraction = changed / samples;
        if (meanRGBDelta < 8 || changedFraction < 0.25) {
          reject(new Error(`Imperceptible shader motion: RGB delta ${meanRGBDelta}, changed fraction ${changedFraction}`));
          return;
        }
        resolve({ passed: ['two-second pixel motion'], meanRGBDelta, changedFraction });
      };
    });
  } finally {
    clearTimeout(timer);
    gl.drawArrays = originalDraw;
    scrollTo({ top: originalScroll, behavior: 'instant' });
  }
}
