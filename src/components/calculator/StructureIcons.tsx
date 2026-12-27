import type { StructureType } from "./StructureSelector";

interface Section {
  /** Structure outline; channels stay open at the top and run out into the ground on both sides. */
  outline: string;
  /** Wetted area up to the water surface. */
  water: string;
  /** Water surface line. */
  surface: string;
}

const sections: Record<Exclude<StructureType, 'arc_channel'>, Section> = {
  circular_culvert: {
    outline: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18z",
    water: "M3 12a9 9 0 0 0 18 0z",
    surface: "M3 12h18",
  },
  box_culvert: {
    outline: "M2 5h20v14H2z",
    water: "M2 12h20v7H2z",
    surface: "M2 12h20",
  },
  rectangular_channel: {
    outline: "M1 5h4v14h14V5h4",
    water: "M5 11h14v8H5z",
    surface: "M5 11h14",
  },
  trapezoidal_channel: {
    outline: "M1 5h2l5 14h8l5-14h2",
    water: "M5.14 11h13.72L16 19H8z",
    surface: "M5.14 11h13.72",
  },
  triangular_channel: {
    outline: "M1 5h2l9 14 9-14h2",
    water: "M6.86 11h10.28L12 19z",
    surface: "M6.86 11h10.28",
  },
};

interface StructureIconProps {
  type: keyof typeof sections;
  className?: string;
}

/** Cross-section of a hydraulic structure with blue water in it; the outline takes the current text color. */
const StructureIcon = ({ type, className = "w-6 h-6" }: StructureIconProps) => {
  const { outline, water, surface } = sections[type];

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={water} fill="#38a3dc" fillOpacity={0.55} stroke="none" />
      <path d={surface} stroke="#0b7fb8" strokeWidth={1.25} />
      <path d={outline} strokeWidth={2} />
    </svg>
  );
};

export default StructureIcon;
