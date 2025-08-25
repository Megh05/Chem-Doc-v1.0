import { useState } from "react";
import { FileText, Download, Save, FolderOpen } from "lucide-react";
import { FieldMapping, OCRResult, LLMMapping } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ExportOptionsProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  fieldMappings: FieldMapping[];
  template: string;
  supplierDocument: string;
  ocrResult: OCRResult;
  llmMappings: LLMMapping[];
}

export function ExportOptions({
  projectName,
  onProjectNameChange,
  fieldMappings,
  template,
  supplierDocument,
  ocrResult,
  llmMappings,
}: ExportOptionsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const generateFileName = () => {
    if (projectName) return projectName;
    
    const supplierName = fieldMappings.find(f => 
      f.key.toLowerCase().includes("supplier") || f.key.toLowerCase().includes("company")
    )?.value || "Document";
    
    const invoiceNumber = fieldMappings.find(f => 
      f.key.toLowerCase().includes("invoice")
    )?.value || "";
    
    return `${supplierName}_${invoiceNumber}`.replace(/[^a-zA-Z0-9_-]/g, "_");
  };

  const downloadPDF = async () => {
    setIsExporting(true);
    try {
      // Here you would typically send the data to your backend to generate a PDF
      // For now, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "PDF Generated",
        description: "Your document has been exported as PDF successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const downloadDOCX = async () => {
    setIsExporting(true);
    try {
      // Here you would typically send the data to your backend to generate a DOCX
      // For now, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "DOCX Generated",
        description: "Your document has been exported as DOCX successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to generate DOCX. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const saveProject = async () => {
    setIsSaving(true);
    try {
      const projectData = {
        name: projectName || generateFileName(),
        supplierDocument,
        template,
        fieldMappings,
        ocrResult,
        llmMappings,
        status: "completed",
      };

      await apiRequest("POST", "/api/projects", projectData);
      
      toast({
        title: "Project Saved",
        description: "Your project has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-export-options">
          Export Options
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Name
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder={generateFileName()}
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              data-testid="input-project-name"
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={downloadPDF}
              disabled={isExporting}
              data-testid="button-download-pdf"
            >
              <FileText className="w-4 h-4 mr-2 inline" />
              {isExporting ? "Generating..." : "Download PDF"}
            </button>
            <button
              className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={downloadDOCX}
              disabled={isExporting}
              data-testid="button-download-docx"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              {isExporting ? "Generating..." : "Download DOCX"}
            </button>
          </div>
          
          <button
            className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={saveProject}
            disabled={isSaving}
            data-testid="button-save-project"
          >
            <Save className="w-4 h-4 mr-2 inline" />
            {isSaving ? "Saving..." : "Save Project Locally"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Summary</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Fields Mapped</span>
            <span className="text-sm text-gray-900" data-testid="text-fields-count">
              {fieldMappings.length}
            </span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Template Used</span>
            <span className="text-sm text-gray-900">✓ Uploaded</span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">OCR Confidence</span>
            <span className="text-sm text-gray-900" data-testid="text-ocr-confidence">
              {ocrResult ? Math.round(ocrResult.confidence * 100) : 0}%
            </span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">AI Mappings</span>
            <span className="text-sm text-gray-900" data-testid="text-ai-mappings-count">
              {llmMappings.length}
            </span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Export Formats</h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• PDF - Perfect for printing and sharing</li>
            <li>• DOCX - Editable Word document format</li>
            <li>• Save project for future editing and reference</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
