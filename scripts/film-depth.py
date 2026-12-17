# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "onnxruntime", "opencv-python-headless", "pillow"]
# ///
"""Bake the depth maps that let the homepage film move a camera through a still.

  uv run scripts/film-depth.py MODEL.onnx apps/marketing/src/assets/film/photo.webp ...

Writes photo-depth.webp beside each photo: white is near, black is far. Run it
by hand after changing a photo; the website build only reads the result.

MODEL is Depth Anything V2 *Small* (Apache 2.0; the larger ones are
non-commercial): huggingface.co/onnx-community/depth-anything-v2-small,
file onnx/model.onnx.
"""

import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime
from PIL import Image

MEAN, STD = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])


def bake(session: onnxruntime.InferenceSession, photo: Path) -> None:
    image = Image.open(photo).convert("RGB")
    scale = 700 / min(image.size)
    # The model reads 14-pixel patches.
    size = tuple(round(side * scale / 14) * 14 for side in image.size)
    pixels = np.asarray(image.resize(size, Image.Resampling.LANCZOS)) / 255
    batch = ((pixels - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)
    depth = session.run(None, {"pixel_values": batch})[0][0]
    low, high = np.percentile(depth, [1, 99])
    depth = np.clip((depth - low) / (high - low), 0, 1).astype(np.float32)
    # Grow near shapes past their outline, so the camera stretches the quiet
    # background beside an object instead of the object's own edge.
    depth = cv2.dilate(depth, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    depth = cv2.GaussianBlur(depth, (0, 0), 3)
    result = Image.fromarray((depth * 255).round().astype(np.uint8))
    result.thumbnail((640, 640), Image.Resampling.LANCZOS)
    target = photo.with_name(f"{photo.stem}-depth.webp")
    result.save(target, quality=88, method=6)
    print(target, result.size, f"{target.stat().st_size // 1024} kB")


if __name__ == "__main__":
    model, *photos = sys.argv[1:]
    session = onnxruntime.InferenceSession(model)
    for name in photos:
        bake(session, Path(name))
