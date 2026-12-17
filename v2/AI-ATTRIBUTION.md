# AI Background Removal — Third-Party Notices

SSG SMART HUB uses the following free, browser-side components for optional AI background removal.

## U²-NetP ONNX model

- Model: U²-NetP (small), 4,574,861 bytes.
- Purpose: local salient-subject segmentation and alpha-mask generation.
- Weights license: Apache License 2.0.
- ONNX distribution: rembg project, MIT License; browser-accessible byte-for-byte mirror maintained at https://huggingface.co/edgetools/u2netp.
- Model SHA-256: `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`.
- Upstream project and license: https://github.com/xuebinqin/U-2-Net
- Distribution license: https://github.com/danielgatis/rembg

The model is fetched on demand from the public model host, integrity-checked in the browser, and cached locally when browser storage permits. User photos and pixel data are not sent to the model host.

## ONNX Runtime Web

- Runtime: onnxruntime-web 1.22.0, loaded on demand from jsDelivr.
- License: MIT.
- Source and license: https://github.com/microsoft/onnxruntime
- Runtime assets are fetched by the browser; inference is performed locally with the WASM execution provider.

## Privacy and availability

The AI model and runtime require an internet connection on first use. After successful model caching, the model may remain available offline subject to browser storage eviction; the runtime script/WASM assets may still require network access. If AI resources cannot be loaded, the editor reports the issue and leaves the image unchanged. Manual erase/restore and color-based background removal remain available.

These third-party components are provided under their respective upstream licenses and without warranty.
