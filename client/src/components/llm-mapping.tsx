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
      const response = await apiRequest("POST", "/api/llm-mapping", {
        text: ocrResult.text,
        templateFields,
        apiKey,
      });
      
      const result = await response.json();
      onLlmMappings(result.mappings || []);
      
      toast({
        title: "Field Mapping Complete",
        description: `Mapped ${result.mappings?.length || 0} fields with AI assistance.`,
      });
    } catch (error) {
      toast({
        title: "Mapping Failed",
        description: "Failed to generate field mappings. Please check your API key.",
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
            <div className="flex items-center space-x-2 text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm">Analyzing...</span>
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
            <p className="text-gray-500">AI field mapping not started yet.</p>
            <button
              className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              onClick={processLLMMapping}
              data-testid="button-retry-mapping"
            >
              Start AI Mapping
            </button>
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
