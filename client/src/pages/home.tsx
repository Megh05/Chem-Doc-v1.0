import { useState } from "react";
import { StepIndicator } from "@/components/step-indicator";
import { SettingsPanel } from "@/components/settings-panel";
import { DocumentUpload } from "@/components/document-upload";
import { OCRReview } from "@/components/ocr-review";
import { LLMMappingComponent } from "@/components/llm-mapping";
import { KeyValueEditor } from "@/components/key-value-editor";
import { DocumentPreview } from "@/components/document-preview";
import { ExportOptions } from "@/components/export-options";
import { SavedProjectsModal } from "@/components/saved-projects-modal";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { FieldMapping, OCRResult, LLMMapping as LLMMappingType } from "@shared/schema";
import { Bell, Settings, FlaskConical } from "lucide-react";

export type ProcessingStep = "upload" | "ocr-review" | "llm-mapping" | "edit-preview" | "export";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<ProcessingStep>("upload");
  const [showSettings, setShowSettings] = useState(false);
  const [showSavedProjects, setShowSavedProjects] = useState(false);
  const [supplierDocument, setSupplierDocument] = useState<string | null>(null);
  const [template, setTemplate] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [llmMappings, setLlmMappings] = useState<LLMMappingType[]>([]);
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
  const [projectName, setProjectName] = useState("");
  
  const [apiKey] = useLocalStorage("mistral-api-key", "");

  const steps: { key: ProcessingStep; label: string; number: number }[] = [
    { key: "upload", label: "Upload Documents", number: 1 },
    { key: "ocr-review", label: "OCR Review", number: 2 },
    { key: "llm-mapping", label: "LLM Mapping", number: 3 },
    { key: "edit-preview", label: "Edit & Preview", number: 4 },
    { key: "export", label: "Export", number: 5 },
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  const canProceedToStep = (stepKey: ProcessingStep): boolean => {
    switch (stepKey) {
      case "upload":
        return true;
      case "ocr-review":
        return !!(supplierDocument && template);
      case "llm-mapping":
        return !!(ocrResult);
      case "edit-preview":
        return !!(llmMappings.length > 0);
      case "export":
        return !!(fieldMappings.length > 0);
      default:
        return false;
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case "upload":
        return (
          <DocumentUpload
            supplierDocument={supplierDocument}
            template={template}
            onSupplierDocumentChange={setSupplierDocument}
            onTemplateChange={setTemplate}
            onProcessDocuments={() => {
              if (canProceedToStep("ocr-review")) {
                setCurrentStep("ocr-review");
              }
            }}
            canProcess={canProceedToStep("ocr-review")}
          />
        );
      case "ocr-review":
        return (
          <OCRReview
            supplierDocument={supplierDocument!}
            ocrResult={ocrResult}
            onOcrResult={setOcrResult}
            onContinue={() => setCurrentStep("llm-mapping")}
            apiKey={apiKey}
          />
        );
      case "llm-mapping":
        return (
          <LLMMappingComponent
            ocrResult={ocrResult!}
            template={template!}
            llmMappings={llmMappings}
            onLlmMappings={setLlmMappings}
            onContinue={() => {
              // Convert LLM mappings to field mappings
              const newMappings: FieldMapping[] = llmMappings.map(mapping => ({
                key: mapping.field,
                value: mapping.value,
                confidence: mapping.confidence,
                source: "llm"
              }));
              setFieldMappings(newMappings);
              setCurrentStep("edit-preview");
            }}
            apiKey={apiKey}
          />
        );
      case "edit-preview":
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <KeyValueEditor
              fieldMappings={fieldMappings}
              onFieldMappingsChange={setFieldMappings}
            />
            <DocumentPreview
              fieldMappings={fieldMappings}
              template={template!}
            />
          </div>
        );
      case "export":
        return (
          <ExportOptions
            projectName={projectName}
            onProjectNameChange={setProjectName}
            fieldMappings={fieldMappings}
            template={template!}
            supplierDocument={supplierDocument!}
            ocrResult={ocrResult!}
            llmMappings={llmMappings}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FlaskConical className="text-primary text-2xl" data-testid="logo-icon" />
                <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">
                  ChemDoc Processor
                </h1>
              </div>
              <span className="text-sm text-gray-500 hidden sm:block" data-testid="app-description">
                Automate Chemical Supplier Document Processing
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                className="text-gray-400 hover:text-gray-500 transition-colors"
                data-testid="button-notifications"
              >
                <Bell className="text-lg" />
              </button>
              <button 
                className="text-gray-400 hover:text-gray-500 transition-colors"
                onClick={() => setShowSettings(true)}
                data-testid="button-settings"
              >
                <Settings className="text-lg" />
              </button>
              <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">JD</span>
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block" data-testid="text-username">
                  John Doe
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step Indicator */}
        <div className="mb-8">
          <StepIndicator 
            steps={steps} 
            currentStep={currentStep}
            onStepClick={(stepKey) => {
              if (canProceedToStep(stepKey as ProcessingStep)) {
                setCurrentStep(stepKey as ProcessingStep);
              }
            }}
          />
        </div>

        {/* Main Content */}
        {renderCurrentStep()}

        {/* Navigation */}
        {currentStep !== "upload" && (
          <div className="mt-8 flex justify-between">
            <button
              onClick={() => {
                const prevIndex = Math.max(0, currentStepIndex - 1);
                setCurrentStep(steps[prevIndex].key);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              data-testid="button-previous"
            >
              Previous
            </button>
            {currentStep !== "export" && (
              <button
                onClick={() => {
                  const nextIndex = Math.min(steps.length - 1, currentStepIndex + 1);
                  const nextStep = steps[nextIndex].key;
                  if (canProceedToStep(nextStep)) {
                    setCurrentStep(nextStep);
                  }
                }}
                disabled={!canProceedToStep(steps[Math.min(steps.length - 1, currentStepIndex + 1)]?.key as ProcessingStep)}
                className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                data-testid="button-next"
              >
                Next
              </button>
            )}
          </div>
        )}
      </div>

      {/* Settings Panel */}
      <SettingsPanel 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
      />

      {/* Saved Projects Modal */}
      <SavedProjectsModal
        isOpen={showSavedProjects}
        onClose={() => setShowSavedProjects(false)}
        onShowProjects={() => setShowSavedProjects(true)}
      />
    </div>
  );
}
