import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, Brain, ThumbsUp, ThumbsDown } from "lucide-react";
import { OCRResult, LLMMapping } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface LLMMappingProps {
  ocrResult: OCRResult;
  template: string;
  llmMappings: LLMMapping[];
  onLlmMappings: (mappings: LLMMapping[]) => void;
  onContinue: () => void;
  apiKey: string;
}

export function LLMMappingComponent({
  ocrResult,
  template,
  llmMappings,
  onLlmMappings,
  onContinue,
  apiKey,
}: LLMMappingProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [templateFields, setTemplateFields] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Extract placeholder fields from template
    const base64Content = atob(template);
    const fieldMatches = base64Content.match(/\{([^}]+)\}/g);
    const fields = fieldMatches?.map(match => match.slice(1, -1)) || [];
    setTemplateFields(fields);
  }, [template]);

  useEffect(() => {
    if (templateFields.length > 0 && llmMappings.length === 0 && apiKey) {
      processLLMMapping();
    }
  }, [templateFields, llmMappings.length, apiKey]);

  const processLLMMapping = async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your Mistral API key in settings.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      console.log("Starting LLM mapping...", { templateFields, textLength: ocrResult.text.length });
      const response = await apiRequest("POST", "/api/llm-mapping", {
        text: ocrResult.text,
        templateFields,
        apiKey,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'LLM mapping request failed');
      }
      
      const result = await response.json();
      console.log("LLM mapping result:", result);
      onLlmMappings(result.mappings || []);
      
      toast({
        title: "AI Field Mapping Complete",
        description: `Mapped ${result.mappings?.length || 0} fields with AI assistance.`,
      });
    } catch (error) {
      console.error("LLM Mapping Error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast({
        title: "Mapping Failed",
        description: `Failed to generate field mappings: ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const updateMappingValue = (index: number, newValue: string) => {
    const updatedMappings = [...llmMappings];
    updatedMappings[index] = { ...updatedMappings[index], value: newValue };
    onLlmMappings(updatedMappings);
  };

  const approveMappingConfidence = (index: number, approved: boolean) => {
    const updatedMappings = [...llmMappings];
    updatedMappings[index] = { 
      ...updatedMappings[index], 
      confidence: approved ? 1.0 : 0.5 
    };
    onLlmMappings(updatedMappings);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600 bg-green-50 border-green-200";
    if (confidence >= 0.6) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900" data-testid="text-llm-mapping">
            AI Field Mapping
          </h2>
          {isProcessing && (
            <div className="flex items-center space-x-3 text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"></div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">AI Mapping in Progress...</span>
                <span className="text-xs text-blue-500">Mistral AI is analyzing your document</span>
              </div>
            </div>
          )}
        </div>

        {templateFields.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Brain className="text-blue-500" />
              <div>
                <p className="text-sm font-medium text-blue-700">Template Analysis</p>
                <p className="text-xs text-blue-600">
                  Found {templateFields.length} fields: {templateFields.join(", ")}
                </p>
              </div>
            </div>
          </div>
        )}

        {llmMappings.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="text-green-500" />
              <div>
                <p className="text-sm font-medium text-green-700">AI Mapping Completed</p>
                <p className="text-xs text-green-600">
                  Generated {llmMappings.length} field mappings
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {llmMappings.map((mapping, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-lg ${getConfidenceColor(mapping.confidence)}`}
                  data-testid={`mapping-${mapping.field}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{mapping.field}</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium">
                        {Math.round(mapping.confidence * 100)}% confidence
                      </span>
                      <button
                        onClick={() => approveMappingConfidence(index, true)}
                        className="text-green-600 hover:text-green-700"
                        data-testid={`button-approve-${mapping.field}`}
                      >
                        <ThumbsUp size={16} />
                      </button>
                      <button
                        onClick={() => approveMappingConfidence(index, false)}
                        className="text-red-600 hover:text-red-700"
                        data-testid={`button-reject-${mapping.field}`}
                      >
                        <ThumbsDown size={16} />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={mapping.value}
                    onChange={(e) => updateMappingValue(index, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                    data-testid={`input-${mapping.field}-value`}
                  />
                  <p className="text-xs mt-2 opacity-75">{mapping.reasoning}</p>
                </div>
              ))}
            </div>

            <button
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              onClick={onContinue}
              data-testid="button-continue-to-edit"
            >
              Continue to Edit & Preview
            </button>
          </div>
        )}

        {!llmMappings.length && !isProcessing && templateFields.length > 0 && (
          <div className="text-center py-8">
            <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500 mb-2">AI field mapping not started yet.</p>
            {!apiKey && (
              <p className="text-red-500 text-sm mb-4">Please configure your Mistral API key in settings first</p>
            )}
            <button
              className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              onClick={processLLMMapping}
              disabled={!apiKey}
              data-testid="button-retry-mapping"
            >
              {!apiKey ? "Configure API Key First" : "Start AI Field Mapping"}
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="text-center py-12">
            <div className="inline-flex items-center space-x-4 bg-blue-50 px-8 py-6 rounded-xl">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
              <div className="text-left">
                <p className="text-lg font-medium text-blue-900">AI Analysis in Progress...</p>
                <p className="text-sm text-blue-600">Mistral AI is mapping fields intelligently</p>
                <div className="mt-2 bg-blue-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full animate-pulse rounded-full" style={{width: '80%'}}></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Mapping Process</h3>
        
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
              1
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Template Analysis</p>
              <p className="text-xs text-gray-500">
                AI identifies placeholder fields in your template
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
              2
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Text Analysis</p>
              <p className="text-xs text-gray-500">
                AI analyzes the extracted text for relevant data
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
              3
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Intelligent Mapping</p>
              <p className="text-xs text-gray-500">
                AI maps extracted data to template fields with confidence scores
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              4
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Review & Approve</p>
              <p className="text-xs text-gray-500">
                Review AI suggestions and approve or modify mappings
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Confidence Levels</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>80%+ - High confidence mapping</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span>60-80% - Medium confidence mapping</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>&lt;60% - Low confidence mapping</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
