import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  type Point,
  type RainMapReading,
  contourLabels,
  contours,
  gridSize,
  gridValue,
  mainland,
  nakhchivan,
  readRainMap,
  towns,
} from "@/lib/rainMap";

interface RainMapDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: number) => void;
}

// Whole map visible at zoom 1: limited by the dialog width or by the height left for the map.
const FIT_WIDTH = `min(100%, (95dvh - 250px) * ${MAP_WIDTH / MAP_HEIGHT})`;
const MAX_ZOOM = 4;
const ZOOM_FACTOR = 1.5;
const KEY_STEP = 4;
const ARROWS: Record<string, Point> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

const COLORS: [number, number[]][] = [
  [30, [233, 244, 250]],
  [40, [196, 226, 241]],
  [50, [150, 205, 228]],
  [60, [104, 180, 214]],
  [80, [52, 140, 190]],
  [100, [24, 98, 152]],
];

const LABEL_OFFSET = {
  right: { dx: 7, dy: 4, anchor: "start" },
  top: { dx: 0, dy: -8, anchor: "middle" },
  left: { dx: -7, dy: 4, anchor: "end" },
  bottom: { dx: 0, dy: 17, anchor: "middle" },
} as const;

const colorFor = (value: number) => {
  let i = 1;
  while (i < COLORS.length - 1 && value > COLORS[i][0]) i++;
  const [low, from] = COLORS[i - 1];
  const [high, to] = COLORS[i];
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return from.map((channel, k) => channel + (to[k] - channel) * t);
};

const drawShading = () => {
  const canvas = document.createElement("canvas");
  canvas.width = gridSize.width;
  canvas.height = gridSize.height;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(gridSize.width, gridSize.height);
  for (let i = 0; i < gridSize.width * gridSize.height; i++) {
    image.data.set([...colorFor(gridValue(i)), 255], i * 4);
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
};

const toPath = (points: Point[], close = false) =>
  `M${points.map((point) => point.join(" ")).join("L")}${close ? "Z" : ""}`;

const RainMapDialog = ({ open, onOpenChange, onSelect }: RainMapDialogProps) => {
  const { t, i18n } = useTranslation();
  const language = i18n.language.startsWith("az") ? "az" : i18n.language.startsWith("ru") ? "ru" : "en";
  const shading = useMemo(drawShading, []);
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pin, setPin] = useState<Point | null>(null);
  const [selected, setSelected] = useState<RainMapReading | null>(null);
  const [hovered, setHovered] = useState<RainMapReading | null>(null);

  const pointFrom = (event: MouseEvent): Point => {
    const matrix = svgRef.current!.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return [x, y];
  };

  const pick = (point: Point) => {
    const reading = readRainMap(...point);
    setHovered(reading.value === null ? reading : null);
    if (reading.value === null) return;
    setPin(point);
    setSelected(reading);
    onSelect(reading.value);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const move = ARROWS[event.key];
    if (!move) return;
    event.preventDefault();
    const [x, y] = pin ?? [480, 300];
    pick([x + move[0], y + move[1]]);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setHovered(readRainMap(...pointFrom(event)));
  };

  // Keep the middle of the view in place while the map grows or shrinks.
  const changeZoom = (factor: number) => {
    const box = scrollRef.current!;
    const next = Math.max(1, Math.min(MAX_ZOOM, zoom * factor));
    const ratio = next / zoom;
    const left = (box.scrollLeft + box.clientWidth / 2) * ratio - box.clientWidth / 2;
    const top = (box.scrollTop + box.clientHeight / 2) * ratio - box.clientHeight / 2;
    setZoom(next);
    requestAnimationFrame(() => box.scrollTo(left, top));
  };

  const reading = hovered ?? selected;
  let heading = t("rainMap.prompt");
  let detail = t("rainMap.promptDetail");
  if (reading) {
    detail = t(`rainMap.${reading.note}`, { ...reading });
    if (reading.value === null) heading = t("rainMap.noValue");
    else heading = hovered ? String(reading.value) : t("rainMap.selected", { value: reading.value });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[95dvh] max-w-4xl flex-col gap-3 p-4 sm:p-6">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>{t("rainMap.title")}</DialogTitle>
          <DialogDescription>{t("rainMap.description")}</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <div className="h-24 min-w-0 flex-1 sm:h-14" aria-live="polite">
            <p className="text-lg font-semibold">{heading}</p>
            <p className="text-sm text-muted-foreground">{detail}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label={t("rainMap.zoomOut")}
            disabled={zoom <= 1}
            onClick={() => changeZoom(1 / ZOOM_FACTOR)}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label={t("rainMap.zoomIn")}
            disabled={zoom >= MAX_ZOOM}
            onClick={() => changeZoom(ZOOM_FACTOR)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto rounded-md border bg-muted focus-within:ring-2 focus-within:ring-ring">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="mx-auto block h-auto max-w-none cursor-crosshair touch-manipulation outline-none"
            style={{ width: `calc(${FIT_WIDTH} * ${zoom})` }}
            tabIndex={0}
            role="application"
            aria-label={t("rainMap.mapLabel")}
            onClick={(event) => pick(pointFrom(event))}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHovered(null)}
            onKeyDown={handleKeyDown}
          >
            <defs>
              <clipPath id="rain-map-land">
                <path d={toPath(mainland, true)} />
              </clipPath>
              <pattern
                id="rain-map-no-data"
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <path d="M0 0V8" stroke="#8793a0" strokeWidth="1.5" />
              </pattern>
            </defs>
            <g clipPath="url(#rain-map-land)">
              <image
                href={shading}
                x="-0.5"
                y="-0.5"
                width={gridSize.width * gridSize.step}
                height={gridSize.height * gridSize.step}
                preserveAspectRatio="none"
              />
              {contours.map((contour, index) => (
                <path
                  key={index}
                  d={toPath(contour.points)}
                  fill="none"
                  stroke="#0d1b27"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              ))}
            </g>
            <path d={toPath(mainland, true)} fill="none" stroke="#51606e" strokeWidth="1.3" />
            <path d={toPath(nakhchivan, true)} fill="url(#rain-map-no-data)" stroke="#51606e" strokeWidth="1.3" />
            <g className="pointer-events-none select-none" strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
              {towns.map((town) => {
                const { dx, dy, anchor } = LABEL_OFFSET[town.side];
                return (
                  <g key={town.az}>
                    <circle cx={town.x} cy={town.y} r="2.6" fill="#13202c" />
                    <text
                      x={town.x + dx}
                      y={town.y + dy}
                      textAnchor={anchor}
                      fontSize="13"
                      fill="#13202c"
                      stroke="#ffffffd0"
                      strokeWidth="3"
                    >
                      {town[language]}
                    </text>
                  </g>
                );
              })}
              {contourLabels.map(([value, x, y]) => (
                <text
                  key={`${x}-${y}`}
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill="#0d1b27"
                  stroke="#fff"
                  strokeWidth="5"
                >
                  {value}
                </text>
              ))}
              <text x="860" y="480" textAnchor="middle" fontSize="18" className="fill-muted-foreground">
                {t("rainMap.sea")}
              </text>
            </g>
            {pin && (
              <g transform={`translate(${pin[0]} ${pin[1]}) scale(${1 / Math.sqrt(zoom)})`} className="pointer-events-none">
                <circle r="9" fill="none" stroke="#fff" strokeWidth="5" />
                <circle r="9" fill="none" stroke="#d4145a" strokeWidth="3" />
                <circle r="2" fill="#d4145a" />
              </g>
            )}
          </svg>
        </div>

        <Button type="button" className="sm:self-end" onClick={() => onOpenChange(false)}>
          {t("rainMap.done")}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default RainMapDialog;
