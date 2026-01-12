import jsPDF from 'jspdf';
import { CalculateStructureResponse } from './api';

export interface InputParameters {
  // Common
  structureType: string;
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

interface PdfExportData {
  structureType: string;
  results: CalculateStructureResponse;
  inputParams: InputParameters;
}

export const generatePdfReport = (data: PdfExportData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246]; // Blue
  const successColor: [number, number, number] = [34, 197, 94]; // Green
  const errorColor: [number, number, number] = [239, 68, 68]; // Red
  const textColor: [number, number, number] = [31, 41, 55]; // Dark gray
  const mutedColor: [number, number, number] = [107, 114, 128]; // Gray
  const lightBg: [number, number, number] = [249, 250, 251]; // Light background
  
  let yPos = 20;
  
  // Helper function to add section header
  const addSectionHeader = (title: string) => {
    doc.setFillColor(...lightBg);
    doc.rect(20, yPos - 5, pageWidth - 40, 10, 'F');
    doc.setTextColor(...primaryColor);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 25, yPos + 2);
    yPos += 12;
  };
  
  // Helper function to add parameter row
  const addParamRow = (label: string, value: string | number, unit?: string) => {
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(label, 25, yPos);
    
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'bold');
    const displayValue = typeof value === 'number' ? value.toString() : value;
    doc.text(`${displayValue}${unit ? ' ' + unit : ''}`, pageWidth - 25, yPos, { align: 'right' });
    yPos += 7;
  };
  
  // Header - Simple title
  doc.setTextColor(...textColor);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Hydraulic Calculation Report', 20, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`, 20, yPos);
  yPos += 5;
  
  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(20, yPos, pageWidth - 20, yPos);
  yPos += 12;
  
  // Structure Type & Material
  addSectionHeader('Structure Information');
  addParamRow('Structure Type', data.structureType);
  addParamRow('Material', data.inputParams.material.charAt(0).toUpperCase() + data.inputParams.material.slice(1));
  yPos += 5;
  
  // Geometric Parameters
  addSectionHeader('Geometric Parameters');
  
  if (data.inputParams.diameter !== undefined) {
    addParamRow('Diameter', data.inputParams.diameter, 'mm');
  }
  if (data.inputParams.width !== undefined) {
    addParamRow('Width', data.inputParams.width, 'mm');
  }
  if (data.inputParams.height !== undefined) {
    addParamRow('Height', data.inputParams.height, 'mm');
  }
  if (data.inputParams.bottomWidth !== undefined) {
    addParamRow('Bottom Width', data.inputParams.bottomWidth, 'm');
  }
  if (data.inputParams.sideSlope !== undefined) {
    addParamRow('Side Slope', `1:${data.inputParams.sideSlope}`);
  }
  if (data.inputParams.channelLength !== undefined) {
    addParamRow('Channel Length', data.inputParams.channelLength, 'm');
  }
  
  addParamRow('Flow Height', data.inputParams.flowHeightPercent, '%');
  addParamRow('Slope', data.inputParams.slope, '%');
  yPos += 5;
  
  // Hydraulic Input Parameters
  addSectionHeader('Hydraulic Input Parameters');
  addParamRow('Rain Intensity', data.inputParams.rainIntensity, 'L/s/ha');
  addParamRow('Calculation Area', data.inputParams.calculationArea, 'ha');
  if (data.inputParams.manningN !== undefined) {
    addParamRow("Manning's n", data.inputParams.manningN);
  }
  if (data.inputParams.designFlow) {
    addParamRow('Design Flow', data.inputParams.designFlow, 'm³/s');
  }
  yPos += 5;
  
  // Flow Result Status (prominent display)
  const isFlowSatisfied = data.results.result === 'FLOW_IS_SATISFIED';
  doc.setFillColor(...(isFlowSatisfied ? successColor : errorColor));
  doc.roundedRect(20, yPos, pageWidth - 40, 20, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  const statusText = isFlowSatisfied ? '✓ FLOW IS SATISFIED' : '✗ FLOW FAILED';
  doc.text(statusText, pageWidth / 2, yPos + 13, { align: 'center' });
  yPos += 30;
  
  // Calculated Hydraulic Parameters
  addSectionHeader('Calculated Hydraulic Parameters');
  addParamRow('Cross-Sectional Area (A)', data.results.crossSectionalArea.toFixed(6), 'm²');
  addParamRow('Wetted Perimeter (P)', data.results.wettedPerimeter.toFixed(6), 'm');
  addParamRow('Hydraulic Radius (R = A/P)', data.results.hydraulicRadius.toFixed(6), 'm');
  addParamRow('Flow Velocity (V)', data.results.waterSpeed.toFixed(4), 'm/s');
  yPos += 5;
  
  // Flow Rate Comparison
  addSectionHeader('Flow Rate Analysis');
  addParamRow('Pipe Capacity (Q)', data.results.currentFlowRate.toFixed(4), 'L/s');
  addParamRow('Required Flow Rate (Qr)', data.results.requiredFlowRate.toFixed(4), 'L/s');
  
  const flowRatio = (data.results.currentFlowRate / data.results.requiredFlowRate * 100).toFixed(1);
  addParamRow('Capacity Ratio (Q/Qr)', flowRatio, '%');
  
  const flowDifference = data.results.currentFlowRate - data.results.requiredFlowRate;
  addParamRow('Flow Margin', flowDifference.toFixed(4), 'L/s');
  yPos += 5;
  
  // Design Verification Section
  addSectionHeader('Design Verification Checks');
  
  const verifications = [
    { 
      label: 'Slope Check', 
      passed: data.results.isSlopeValid,
      description: data.results.isSlopeValid ? 'Within acceptable range' : 'Outside acceptable range'
    },
    { 
      label: 'Filling Ratio Check', 
      passed: data.results.isFillingRatioValid,
      description: data.results.isFillingRatioValid ? 'Adequate freeboard maintained' : 'Insufficient freeboard'
    },
    { 
      label: 'Self-Cleansing Velocity', 
      passed: data.results.isSelfCleansingValid,
      description: data.results.isSelfCleansingValid ? 'Velocity sufficient for self-cleansing' : 'Velocity too low for self-cleansing'
    },
  ];
  
  verifications.forEach((check) => {
    const checkColor = check.passed ? successColor : errorColor;
    
    // Status indicator
    doc.setFillColor(...checkColor);
    doc.circle(28, yPos - 2, 2.5, 'F');
    
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(check.label, 35, yPos);
    
    doc.setTextColor(...checkColor);
    doc.text(check.passed ? 'PASS' : 'FAIL', pageWidth - 25, yPos, { align: 'right' });
    
    yPos += 5;
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(check.description, 35, yPos);
    yPos += 8;
  });
  
  // Summary Box
  yPos += 5;
  doc.setFillColor(...lightBg);
  doc.roundedRect(20, yPos, pageWidth - 40, 25, 2, 2, 'F');
  doc.setDrawColor(...(isFlowSatisfied ? successColor : errorColor));
  doc.setLineWidth(1);
  doc.roundedRect(20, yPos, pageWidth - 40, 25, 2, 2, 'S');
  
  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary:', 25, yPos + 8);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const summaryText = isFlowSatisfied 
    ? `The ${data.structureType.toLowerCase()} design meets all hydraulic requirements. Pipe capacity of ${data.results.currentFlowRate.toFixed(2)} L/s exceeds the required ${data.results.requiredFlowRate.toFixed(2)} L/s.`
    : `The ${data.structureType.toLowerCase()} design does not meet hydraulic requirements. Consider increasing dimensions or adjusting slope.`;
  
  const splitSummary = doc.splitTextToSize(summaryText, pageWidth - 55);
  doc.text(splitSummary, 25, yPos + 16);
  
  // Footer
  const footerY = pageHeight - 12;
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(20, footerY - 5, pageWidth - 20, footerY - 5);
  
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Generated by FlowMaster', pageWidth / 2, footerY, { align: 'center' });
  
  // Save the PDF
  const fileName = `Hydraulic_Report_${data.structureType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};
