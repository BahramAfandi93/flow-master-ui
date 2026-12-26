import jsPDF from 'jspdf';
import type { TFunction } from 'i18next';
import type { StructureType } from '@/components/calculator/StructureSelector';
import { CalculateStructureResponse } from './api';
import { drawCulvertSchematic, SchematicShape } from './pdfSchematic';
import regularFontUrl from '@/assets/fonts/LiberationSans-Regular.ttf';
import boldFontUrl from '@/assets/fonts/LiberationSans-Bold.ttf';

export interface InputParameters {
  // Common
  material: string;
  slope: number;
  flowHeightPercent: number;
  rainIntensity: number;
  calculationArea: number;

  // Circular culvert
  diameter?: number;

  // Box culvert / rectangular
  width?: number;
  height?: number;

  // Channel specific
  bottomWidth?: number;
  sideSlope?: number;
  channelLength?: number;
  manningN?: number;
  designFlow?: string;
}

export interface PdfExportData {
  structureType: StructureType;
  results: CalculateStructureResponse;
  /** The inputs the results were calculated from, not whatever the form shows now. */
  inputParams: InputParameters;
}

type Color = [number, number, number];

const PRIMARY: Color = [59, 130, 246];
const SUCCESS: Color = [34, 197, 94];
const ERROR: Color = [239, 68, 68];
const TEXT: Color = [31, 41, 55];
const MUTED: Color = [107, 114, 128];
const LIGHT_BG: Color = [249, 250, 251];
const LINE: Color = [229, 231, 235];

// The fonts built into jsPDF have no Cyrillic or Azerbaijani letters.
const FONT = 'LiberationSans';
const MARGIN = 20;
const PADDING = 25;
const TOP = 20;
const FOOTER_HEIGHT = 20;
const SCHEMATIC_WIDTH = 72;
const COLUMN_GAP = 4;

const loadFont = async (url: string): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load the report font: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
};

// Chrome has no Azerbaijani formats; Turkish writes numbers and numeric dates the same way
const formatLocale = (language: string): string => (language === 'az' ? 'tr' : language);

const localDate = (date: Date): string =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

export const generatePdfReport = async (
  { structureType, results, inputParams }: PdfExportData,
  structureLabel: string,
  t: TFunction,
  language: string,
): Promise<void> => {
  const [regularFont, boldFont] = await Promise.all([loadFont(regularFontUrl), loadFont(boldFontUrl)]);

  const doc = new jsPDF();
  doc.addFileToVFS('LiberationSans-Regular.ttf', regularFont);
  doc.addFont('LiberationSans-Regular.ttf', FONT, 'normal');
  doc.addFileToVFS('LiberationSans-Bold.ttf', boldFont);
  doc.addFont('LiberationSans-Bold.ttf', FONT, 'bold');

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const now = new Date();
  let yPos = TOP;
  let sectionRight = pageWidth - MARGIN;

  const label = (key: string, values?: Record<string, string | number>): string => t(`report.${key}`, values);
  const unit = (key: string): string => label(`units.${key}`);
  const number = (value: number, maxDecimals = 3): string =>
    new Intl.NumberFormat(formatLocale(language), { maximumFractionDigits: maxDecimals, useGrouping: false }).format(value);

  const setText = (size: number, style: 'normal' | 'bold', color: Color) => {
    doc.setFont(FONT, style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  // Start a new page when the next block would run into the footer
  const ensureSpace = (height: number) => {
    if (yPos + height > pageHeight - FOOTER_HEIGHT) {
      doc.addPage();
      yPos = TOP;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(20); // the header and its first row stay together
    doc.setFillColor(...LIGHT_BG);
    doc.rect(MARGIN, yPos - 5, sectionRight - MARGIN, 8, 'F');
    setText(11, 'bold', PRIMARY);
    doc.text(title, PADDING, yPos + 0.5);
    yPos += 9;
  };

  const addParamRow = (name: string, value: string, valueUnit?: string) => {
    ensureSpace(6);
    setText(9, 'normal', MUTED);
    doc.text(name, PADDING, yPos);
    setText(9, 'bold', TEXT);
    doc.text(valueUnit ? `${value} ${valueUnit}` : value, sectionRight - (PADDING - MARGIN), yPos, { align: 'right' });
    yPos += 6;
  };

  const endSection = () => {
    yPos += 4;
  };

  // Title
  setText(18, 'bold', TEXT);
  doc.text(label('title'), MARGIN, yPos);
  yPos += 7;
  setText(10, 'normal', MUTED);
  const date = new Intl.DateTimeFormat(formatLocale(language), {
    dateStyle: language === 'az' ? 'short' : 'long',
    timeStyle: 'short',
  }).format(now);
  doc.text(label('generated', { date }), MARGIN, yPos);
  yPos += 4;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, yPos, pageWidth - MARGIN, yPos);
  yPos += 10;

  // Culverts show their cross-section to the right of the input sections
  const { diameter, width, height, flowHeightPercent } = inputParams;
  const millimeters = (value: number): string => `${number(value)} ${unit('mm')}`;
  let schematic: { shape: SchematicShape; fullHeight: number } | null = null;
  if (structureType === 'circular_culvert' && diameter) {
    schematic = { shape: { type: 'circle', diameterLabel: `D = ${millimeters(diameter)}` }, fullHeight: diameter };
  } else if (structureType === 'box_culvert' && width && height) {
    schematic = {
      shape: { type: 'box', width, height, widthLabel: `B = ${millimeters(width)}`, heightLabel: `H = ${millimeters(height)}` },
      fullHeight: height,
    };
  }
  const inputsTop = yPos - 5;
  if (schematic) sectionRight -= SCHEMATIC_WIDTH + COLUMN_GAP;

  // Structure
  addSectionHeader(label('structureInfo'));
  addParamRow(label('structureType'), structureLabel);
  addParamRow(label('material'), t(`calculator.${inputParams.material}`));
  endSection();

  // Geometry
  addSectionHeader(label('geometry'));
  if (inputParams.diameter !== undefined) addParamRow(label('diameter'), number(inputParams.diameter), unit('mm'));
  if (inputParams.width !== undefined) addParamRow(label('width'), number(inputParams.width), unit('mm'));
  if (inputParams.height !== undefined) addParamRow(label('height'), number(inputParams.height), unit('mm'));
  if (inputParams.bottomWidth !== undefined) addParamRow(label('bottomWidth'), number(inputParams.bottomWidth), unit('m'));
  if (inputParams.sideSlope !== undefined) addParamRow(label('sideSlope'), `1:${number(inputParams.sideSlope)}`);
  if (inputParams.channelLength !== undefined) addParamRow(label('channelLength'), number(inputParams.channelLength), unit('m'));
  addParamRow(label('flowHeight'), number(inputParams.flowHeightPercent), '%');
  addParamRow(label('slope'), number(inputParams.slope, 6), '%');
  endSection();

  // Hydraulic inputs
  addSectionHeader(label('hydraulicInputs'));
  addParamRow(label('rainIntensity'), number(inputParams.rainIntensity), unit('lsha'));
  addParamRow(label('calculationArea'), number(inputParams.calculationArea, 6), unit('ha'));
  if (inputParams.manningN !== undefined) addParamRow(label('manningN'), number(inputParams.manningN, 6));
  if (inputParams.designFlow) addParamRow(label('designFlow'), inputParams.designFlow, unit('m3s'));
  endSection();

  // Schematic view
  if (schematic) {
    sectionRight = pageWidth - MARGIN;
    const x = sectionRight - SCHEMATIC_WIDTH;
    const panelHeight = yPos - 9 - inputsTop;
    doc.setFillColor(...LIGHT_BG);
    doc.rect(x, inputsTop, SCHEMATIC_WIDTH, 8, 'F');
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.rect(x, inputsTop, SCHEMATIC_WIDTH, panelHeight, 'S');
    setText(11, 'bold', PRIMARY);
    doc.text(label('schematic'), x + 5, inputsTop + 5.5);
    setText(7, 'normal', MUTED);
    doc.text(label('notToScale'), x + SCHEMATIC_WIDTH / 2, inputsTop + panelHeight - 2, { align: 'center' });

    const waterDepth = millimeters((schematic.fullHeight * flowHeightPercent) / 100);
    drawCulvertSchematic(
      doc,
      { x, y: inputsTop + 10, width: SCHEMATIC_WIDTH, height: panelHeight - 17 },
      schematic.shape,
      flowHeightPercent,
      `h = ${waterDepth} (${number(flowHeightPercent)} %)`,
      FONT,
    );
  }

  // Flow result
  const isFlowSatisfied = results.result === 'FLOW_IS_SATISFIED';
  const statusColor = isFlowSatisfied ? SUCCESS : ERROR;
  ensureSpace(22);
  doc.setFillColor(...statusColor);
  doc.roundedRect(MARGIN, yPos - 4, pageWidth - MARGIN * 2, 14, 3, 3, 'F');
  setText(14, 'bold', [255, 255, 255]);
  doc.text(label(isFlowSatisfied ? 'flowSatisfied' : 'flowFailed'), pageWidth / 2, yPos + 4.8, { align: 'center' });
  yPos += 18;

  // Calculated values; the backend rounds them to 3 decimals
  addSectionHeader(label('calculated'));
  addParamRow(label('area'), number(results.crossSectionalArea), unit('m2'));
  addParamRow(label('perimeter'), number(results.wettedPerimeter), unit('m'));
  addParamRow(label('radius'), number(results.hydraulicRadius), unit('m'));
  addParamRow(label('velocity'), number(results.waterSpeed), unit('ms'));
  endSection();

  // Flow rates
  const { currentFlowRate, requiredFlowRate } = results;
  addSectionHeader(label('flowAnalysis'));
  addParamRow(label('capacity'), number(currentFlowRate), unit('ls'));
  addParamRow(label('required'), number(requiredFlowRate), unit('ls'));
  if (requiredFlowRate > 0) {
    addParamRow(label('ratio'), number((currentFlowRate / requiredFlowRate) * 100, 1), '%');
  }
  addParamRow(label('margin'), number(currentFlowRate - requiredFlowRate), unit('ls'));
  endSection();

  // Design checks
  addSectionHeader(label('checks'));
  const checks = [
    { key: 'slope', passed: results.isSlopeValid },
    { key: 'filling', passed: results.isFillingRatioValid },
    { key: 'cleansing', passed: results.isSelfCleansingValid },
  ];
  checks.forEach(({ key, passed }) => {
    const color = passed ? SUCCESS : ERROR;
    ensureSpace(10);
    doc.setFillColor(...color);
    doc.circle(28, yPos - 1, 2, 'F');
    setText(9, 'bold', TEXT);
    doc.text(label(`${key}Check`), 35, yPos);
    setText(9, 'bold', color);
    doc.text(label(passed ? 'pass' : 'fail'), pageWidth - PADDING, yPos, { align: 'right' });
    setText(8, 'normal', MUTED);
    doc.text(label(`${key}${passed ? 'Pass' : 'Fail'}`), 35, yPos + 4);
    yPos += 9.5;
  });

  // Summary
  setText(9, 'normal', TEXT);
  const summary: string[] = doc.splitTextToSize(
    label(isFlowSatisfied ? 'summarySatisfied' : 'summaryFailed', {
      capacity: number(currentFlowRate),
      required: number(requiredFlowRate),
    }),
    pageWidth - PADDING * 2,
  );
  const summaryHeight = 11 + summary.length * 4;
  ensureSpace(summaryHeight);
  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...statusColor);
  doc.setLineWidth(0.7);
  doc.roundedRect(MARGIN, yPos - 2, pageWidth - MARGIN * 2, summaryHeight, 2, 2, 'FD');
  setText(10, 'bold', TEXT);
  doc.text(label('summary'), PADDING, yPos + 4);
  setText(9, 'normal', TEXT);
  doc.text(summary, PADDING, yPos + 9);

  // Footer on every page
  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page++) {
    doc.setPage(page);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, pageHeight - 15, pageWidth - MARGIN, pageHeight - 15);
    setText(8, 'normal', MUTED);
    doc.text(label('footer'), MARGIN, pageHeight - 10);
    doc.text(label('page', { page, total }), pageWidth - MARGIN, pageHeight - 10, { align: 'right' });
  }

  // Browsers can drop non-Latin file names, so the name uses the type's English key
  const fileType = structureType.split('_').map((word) => word[0].toUpperCase() + word.slice(1)).join('_');
  doc.save(`Hydraulic_Report_${fileType}_${localDate(now)}.pdf`);
};
