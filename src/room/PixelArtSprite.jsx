import React, { useEffect, useRef } from "react";

export default function PixelArtSprite({ sprite, className = "", trimTransparent = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context || !sprite?.rows?.length) return;

    const sourceWidth = Math.max(...sprite.rows.map((row) => row.length));
    const sourceHeight = sprite.rows.length;
    let left = 0;
    let top = 0;
    let right = sourceWidth - 1;
    let bottom = sourceHeight - 1;

    const transparent = (x, y) => sprite.palette[sprite.rows[y]?.[x]] == null;
    if (trimTransparent) {
      while (left < right && Array.from({ length: sourceHeight }, (_, y) => transparent(left, y)).every(Boolean)) left += 1;
      while (right > left && Array.from({ length: sourceHeight }, (_, y) => transparent(right, y)).every(Boolean)) right -= 1;
      while (top < bottom && Array.from({ length: right - left + 1 }, (_, i) => transparent(left + i, top)).every(Boolean)) top += 1;
      while (bottom > top && Array.from({ length: right - left + 1 }, (_, i) => transparent(left + i, bottom)).every(Boolean)) bottom -= 1;
    }

    const width = right - left + 1;
    const height = bottom - top + 1;
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);
    for (let y = 0; y < height; y += 1) {
      const row = sprite.rows[top + y];
      for (let x = 0; x < width; x += 1) {
        const color = sprite.palette[row[left + x]];
        if (!color) continue;
        context.fillStyle = color;
        context.fillRect(x, y, 1, 1);
      }
    }
  }, [sprite, trimTransparent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pixel-art-sprite${className ? ` ${className}` : ""}`}
    />
  );
}
