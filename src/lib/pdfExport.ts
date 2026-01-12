import jsPDF from 'jspdf';
import { CalculateStructureResponse } from './api';

interface PdfExportData {
  structureType: string;
  results: CalculateStructureResponse;
  inputParams?: Record<string, string | number>;
}

export const generatePdfReport = (data: PdfExportData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246]; // Blue
  const successColor: [number, number, number] = [34, 197, 94]; // Green
  const errorColor: [number, number, number] = [239, 68, 68]; // Red
  const textColor: [number, number, number] = [31, 41, 55]; // Dark gray
  const mutedColor: [number, number, number] = [107, 114, 128]; // Gray
  
  let yPos = 20;
  
  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('FlowMaster', 20, 25);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Hydraulic Calculation Report', 20, 33);
  
  // Report date
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`, pageWidth - 20, 25, { align: 'right' });
  
  yPos = 55;
  
  // Structure Type Section
  doc.setTextColor(...textColor);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Structure Type', 20, yPos);
  yPos += 8;
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(data.structureType, 20, yPos);
  yPos += 15;
  
  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(20, yPos, pageWidth - 20, yPos);
  yPos += 15;
  
  // Flow Result Status (prominent display)
  const isFlowSatisfied = data.results.result === 'FLOW_IS_SATISFIED';
  doc.setFillColor(...(isFlowSatisfied ? successColor : errorColor));
  doc.roundedRect(20, yPos, pageWidth - 40, 25, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  const statusText = isFlowSatisfied ? 'FLOW IS SATISFIED' : 'FLOW FAILED';
  doc.text(statusText, pageWidth / 2, yPos + 16, { align: 'center' });
  yPos += 40;
  
  // Hydraulic Parameters Section
  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Hydraulic Parameters', 20, yPos);
  yPos += 10;
  
  const hydraulicParams = [
    { label: 'Cross-Sectional Area', value: data.results.crossSectionalArea.toFixed(4), unit: 'm²' },
    { label: 'Water Speed', value: data.results.waterSpeed.toFixed(2), unit: 'm/s' },
    { label: 'Hydraulic Radius', value: data.results.hydraulicRadius.toFixed(4), unit: 'm' },
    { label: 'Wetted Perimeter', value: data.results.wettedPerimeter.toFixed(4), unit: 'm' },
  ];
  
  hydraulicParams.forEach((param) => {
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(param.label, 25, yPos);
    
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'bold');
    doc.text(`${param.value} ${param.unit}`, pageWidth - 25, yPos, { align: 'right' });
    yPos += 8;
  });
  
  yPos += 10;
  
  // Flow Rate Results Section
  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Flow Rate Results', 20, yPos);
  yPos += 10;
  
  const flowParams = [
    { label: 'Current Flow Rate', value: data.results.currentFlowRate.toFixed(2), unit: 'L/s' },
    { label: 'Required Flow Rate', value: data.results.requiredFlowRate.toFixed(2), unit: 'L/s' },
  ];
  
  flowParams.forEach((param) => {
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(param.label, 25, yPos);
    
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'bold');
    doc.text(`${param.value} ${param.unit}`, pageWidth - 25, yPos, { align: 'right' });
    yPos += 8;
  });
  
  yPos += 15;
  
  // Design Verification Section
  doc.setTextColor(...primaryColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Design Verification', 20, yPos);
  yPos += 12;
  
  const verifications = [
    { label: 'Slope', passed: data.results.isSlopeValid },
    { label: 'Filling Ratio', passed: data.results.isFillingRatioValid },
    { label: 'Self-Cleansing', passed: data.results.isSelfCleansingValid },
  ];
  
  verifications.forEach((check) => {
    const checkColor = check.passed ? successColor : errorColor;
    
    // Status indicator circle
    doc.setFillColor(...checkColor);
    doc.circle(28, yPos - 2, 3, 'F');
    
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(check.label, 35, yPos);
    
    doc.setTextColor(...checkColor);
    doc.setFont('helvetica', 'bold');
    doc.text(check.passed ? 'Valid' : 'Invalid', pageWidth - 25, yPos, { align: 'right' });
    yPos += 10;
  });
  
  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(20, footerY - 5, pageWidth - 20, footerY - 5);
  
  doc.setTextColor(...mutedColor);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Generated by FlowMaster - Hydraulic Engineering Calculator', 20, footerY);
  doc.text('www.flowmaster.app', pageWidth - 20, footerY, { align: 'right' });
  
  // Save the PDF
  const fileName = `FlowMaster_Report_${data.structureType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

// Generate mock data for testing
export const getMockResults = (): CalculateStructureResponse => ({
  crossSectionalArea: 0.0452,
  waterSpeed: 1.85,
  hydraulicRadius: 0.0678,
  wettedPerimeter: 0.6672,
  currentFlowRate: 83.62,
  requiredFlowRate: 75.00,
  isSlopeValid: true,
  isFillingRatioValid: true,
  isSelfCleansingValid: true,
  result: 'FLOW_IS_SATISFIED',
});
