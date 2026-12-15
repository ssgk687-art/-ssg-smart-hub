/* SSG SMART HUB — private, on-device U²-NetP background removal.
 * U²-NetP weights: Apache-2.0. ONNX distribution: MIT.
 * User photos are never sent to any server; only public model/runtime assets are fetched.
 */
(() => {
  'use strict';
  const MODEL_URL = 'https://huggingface.co/edgetools/u2netp/resolve/main/u2netp.onnx';
  const MODEL_SHA256 = '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8';
  const MODEL_CACHE = 'ssg-smart-hub-ai-models-v1';
  const ORT_VERSION = '1.22.0';
  const ORT_SCRIPT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@' + ORT_VERSION + '/dist/ort.min.js';
  let runtimePromise = null;
  let sessionPromise = null;

  const loadRuntime = () => {
    if (window.ort) return Promise.resolve(window.ort);
    if (runtimePromise) return runtimePromise;
    runtimePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = ORT_SCRIPT;
      script.async = true;
      script.onload = () => window.ort ? resolve(window.ort) : reject(new Error('AI runtime did not initialize.'));
      script.onerror = () => { script.remove(); reject(new Error('Could not load the free AI runtime. Connect to the internet once, then retry.')); };
      document.head.append(script);
    }).catch(error => { runtimePromise = null; throw error; });
    return runtimePromise;
  };

  const loadModelBytes = async () => {
    let cache = null;
    try { if ('caches' in window) cache = await window.caches.open(MODEL_CACHE); } catch (_) { /* storage may be unavailable */ }
    let response = null;
    try { if (cache) response = await cache.match(MODEL_URL); } catch (_) { /* fetch fresh below */ }
    if (!response) {
      response = await fetch(MODEL_URL, { mode: 'cors', credentials: 'omit' });
      if (!response.ok) throw new Error('The AI model could not be downloaded. Check your connection and retry.');
      if (cache && response.type !== 'opaque') {
        try { await cache.put(MODEL_URL, response.clone()); } catch (_) { /* usable for this session */ }
      }
    }
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== 4574861) { if (cache) try { await cache.delete(MODEL_URL); } catch (_) {} throw new Error('The AI model file is incomplete. Please retry the download.'); }
    if (window.crypto?.subtle?.digest) {
      const digest = await window.crypto.subtle.digest('SHA-256', bytes);
      const actual = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
      if (actual !== MODEL_SHA256) { if (cache) try { await cache.delete(MODEL_URL); } catch (_) {} throw new Error('AI model integrity check failed. No image was changed.'); }
    }
    return bytes;
  };

  const getSession = async () => {
    if (sessionPromise) return sessionPromise;
    sessionPromise = (async () => {
      const ort = await loadRuntime();
      ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@' + ORT_VERSION + '/dist/';
      ort.env.wasm.numThreads = 1;
      const model = await loadModelBytes();
      return ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    })().catch(error => { sessionPromise = null; throw error; });
    return sessionPromise;
  };

  // Guided filtering aligns the soft saliency matte to real image edges.
  // This preserves fine boundaries (hair, fur, fabric) better than a hard threshold.
  const boxMean = (values, width, height, radius) => {
    const stride = width + 1;
    const integral = new Float64Array((width + 1) * (height + 1));
    for (let y = 1; y <= height; y++) {
      let row = 0;
      for (let x = 1; x <= width; x++) {
        row += values[(y - 1) * width + x - 1];
        integral[y * stride + x] = integral[(y - 1) * stride + x] + row;
      }
    }
    const output = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      const y0 = Math.max(0, y - radius), y1 = Math.min(height, y + radius + 1);
      for (let x = 0; x < width; x++) {
        const x0 = Math.max(0, x - radius), x1 = Math.min(width, x + radius + 1);
        const sum = integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
        output[y * width + x] = sum / ((x1 - x0) * (y1 - y0));
      }
    }
    return output;
  };

  const refineMatte = (rawMask, guidePixels, width, height) => {
    const count = width * height;
    const guide = new Float32Array(count);
    const mask = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const p = i * 4;
      guide[i] = (0.299 * guidePixels[p] + 0.587 * guidePixels[p + 1] + 0.114 * guidePixels[p + 2]) / 255;
      // U²-NetP exports a sigmoid saliency map. Keep its absolute confidence;
      // per-photo min/max stretching can turn weak background noise into hair.
      mask[i] = Math.max(0, Math.min(1, Number(rawMask[i])));
    }
    const radius = 4;
    const meanGuide = boxMean(guide, width, height, radius);
    const meanMask = boxMean(mask, width, height, radius);
    const guideSquared = new Float32Array(count);
    const guideMask = new Float32Array(count);
    for (let i = 0; i < count; i++) { guideSquared[i] = guide[i] * guide[i]; guideMask[i] = guide[i] * mask[i]; }
    const meanGuideSquared = boxMean(guideSquared, width, height, radius);
    const meanGuideMask = boxMean(guideMask, width, height, radius);
    const a = new Float32Array(count), b = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const variance = Math.max(0, meanGuideSquared[i] - meanGuide[i] * meanGuide[i]);
      const covariance = meanGuideMask[i] - meanGuide[i] * meanMask[i];
      a[i] = covariance / (variance + 0.0001);
      b[i] = meanMask[i] - a[i] * meanGuide[i];
    }
    const meanA = boxMean(a, width, height, radius);
    const meanB = boxMean(b, width, height, radius);
    const refined = new Uint8ClampedArray(count);
    for (let i = 0; i < count; i++) {
      const confidence = Math.max(0, Math.min(1, meanA[i] * guide[i] + meanB[i]));
      // A gentle smoothstep retains semi-transparent wisps instead of clipping
      // every pixel below a hard foreground threshold.
      const t = Math.max(0, Math.min(1, (confidence - 0.075) / 0.62));
      refined[i] = Math.round((t * t * (3 - 2 * t)) * 255);
    }
    return refined;
  };

  const remove = async sourceCanvas => {
    if (!sourceCanvas?.width || !sourceCanvas?.height) throw new Error('Choose a photo before using AI background removal.');
    const session = await getSession();
    const inputCanvas = document.createElement('canvas');
    inputCanvas.width = 320;
    inputCanvas.height = 320;
    const inputContext = inputCanvas.getContext('2d', { willReadFrequently: true });
    // Preserve the subject's aspect ratio. Stretching a portrait photo into
    // a square distorts people and objects and can make the saliency mask fail.
    const scale = Math.min(320 / sourceCanvas.width, 320 / sourceCanvas.height);
    const drawWidth = Math.max(1, Math.round(sourceCanvas.width * scale));
    const drawHeight = Math.max(1, Math.round(sourceCanvas.height * scale));
    const offsetX = Math.floor((320 - drawWidth) / 2);
    const offsetY = Math.floor((320 - drawHeight) / 2);
    inputContext.fillStyle = 'rgb(124,116,104)';
    inputContext.fillRect(0, 0, 320, 320);
    inputContext.drawImage(sourceCanvas, offsetX, offsetY, drawWidth, drawHeight);
    const pixels = inputContext.getImageData(0, 0, 320, 320).data;
    const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
    const input = new Float32Array(3 * 320 * 320);
    for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) {
      const pixel = (y * 320 + x) * 4, target = y * 320 + x;
      for (let channel = 0; channel < 3; channel++) input[channel * 320 * 320 + target] = (pixels[pixel + channel] / 255 - mean[channel]) / std[channel];
    }
    const tensor = new window.ort.Tensor('float32', input, [1, 3, 320, 320]);
    const result = await session.run({ [session.inputNames[0]]: tensor });
    // Some ONNX exports expose auxiliary decoder outputs before/after the
    // final saliency map. Select the full-resolution 320x320 mask explicitly.
    const output = session.outputNames
      .map(name => result[name])
      .find(item => item?.data?.length === 320 * 320);
    if (!output) throw new Error('The AI model returned an unexpected mask size. Your photo was not changed.');
    const raw = output.data;
    for (let i = 0; i < raw.length; i++) if (!Number.isFinite(Number(raw[i]))) throw new Error('The AI model returned invalid mask values. Your photo was not changed.');
    const refinedAlpha = refineMatte(raw, pixels, 320, 320);
    const smallMask = document.createElement('canvas');
    smallMask.width = 320; smallMask.height = 320;
    const smallContext = smallMask.getContext('2d');
    const maskPixels = smallContext.createImageData(320, 320);
    for (let y = offsetY; y < offsetY + drawHeight; y++) for (let x = offsetX; x < offsetX + drawWidth; x++) {
      const i = y * 320 + x, offset = i * 4;
      maskPixels.data[offset] = 255; maskPixels.data[offset + 1] = 255; maskPixels.data[offset + 2] = 255; maskPixels.data[offset + 3] = refinedAlpha[i];
    }
    smallContext.putImageData(maskPixels, 0, 0);
    const fullMask = document.createElement('canvas');
    fullMask.width = sourceCanvas.width; fullMask.height = sourceCanvas.height;
    const fullContext = fullMask.getContext('2d', { willReadFrequently: true });
    fullContext.imageSmoothingEnabled = true; fullContext.imageSmoothingQuality = 'high';
    // Remove the letterbox and scale only the real photo area back to its
    // original dimensions, so the final mask lines up with the untouched photo.
    fullContext.drawImage(smallMask, offsetX, offsetY, drawWidth, drawHeight, 0, 0, fullMask.width, fullMask.height);
    const fullPixels = fullContext.getImageData(0, 0, fullMask.width, fullMask.height).data;
    const alpha = new Uint8ClampedArray(fullMask.width * fullMask.height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = fullPixels[i * 4 + 3];
    return alpha;
  };
  window.SSGAIBackground = { remove, refineMatte };
})();
