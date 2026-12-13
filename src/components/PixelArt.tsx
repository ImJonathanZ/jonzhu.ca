/** One pixel rectangle: x, y, width, height, fill. */
export type Rect = [number, number, number, number, string];

interface Props {
  rects: Rect[];
  /** viewBox width and height */
  size: [number, number];
  className?: string;
}

export function PixelArt({ rects, size, className }: Props) {
  return (
    <svg className={className} viewBox={`0 0 ${size[0]} ${size[1]}`} aria-hidden="true" shapeRendering="crispEdges">
      {rects.map(([x, y, w, h, fill], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </svg>
  );
}
