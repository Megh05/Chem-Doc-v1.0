import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, Eye } from "lucide-react";
import { OCRResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface OCRReviewProps {
  supplierDocument: string;
  ocrResult: OCRResult | null;
  onOcrResult: (result: OCRResult) => void;
  onContinue: () => void;
  apiKey: string;
}

export function OCRReview({
  supplierDocument,
  ocrResult,
  onOcrResult,
  onContinue,
  apiKey,
}: OCRReviewProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [editedText, setEditedText] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (supplierDocument && !ocrResult && apiKey) {
      processOCR();
    }
  }, [supplierDocument, ocrResult, apiKey]);

  useEffect(() => {
    if (ocrResult) {
      setEditedText(ocrResult.text);
    }
  }, [ocrResult]);

  const processOCR = async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your Mistral API key in settings.",
        variant: "destructive",
      });
      return;
    }

    if (!supplierDocument) {
      toast({
        title: "No Document",
        description: "Please upload a supplier document first.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      console.log("Starting OCR processing...");
      const response = await apiRequest("POST", "/api/ocr", {
        content: supplierDocument,
        apiKey,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'OCR request failed');
      }
      
      const result = await response.json();
      console.log("OCR result:", result);
      onOcrResult(result);
      
      toast({
        title: "OCR Complete",
        description: "Text extraction completed successfully.",
      });
    } catch (error) {
      console.error("OCR Error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast({
        title: "OCR Failed",
        description: `Failed to extract text: ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleContinue = () => {
    if (ocrResult && editedText !== ocrResult.text) {
      // Update OCR result with edited text
      const updatedResult: OCRResult = {
        ...ocrResult,
        text: editedText,
      };
      onOcrResult(updatedResult);
    }
    onContinue();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900" data-testid="text-ocr-review">
            OCR Text Review
          </h2>
          {isProcessing && (
            <div className="flex items-center space-x-3 text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"></div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Processing with Mistral AI...</span>
                <span className="text-xs text-blue-500">Extracting text from your document</span>
              </div>
            </div>
          )}
        </div>

        {ocrResult && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="text-green-500" />
              <div>
                <p className="text-sm font-medium text-green-700">OCR Completed</p>
                <p className="text-xs text-green-600">
                  Confidence: {Math.round(ocrResult.confidence * 100)}%
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Extracted Text (Editable)
              </label>
              <textarea
                className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                placeholder="Extracted text will appear here..."
                data-testid="textarea-extracted-text"
              />
              <p className="text-xs text-gray-500 mt-1">
                Review and edit the extracted text if needed before proceeding to field mapping.
              </p>
            </div>

            <button
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              onClick={handleContinue}
              data-testid="button-continue-to-mapping"
            >
              Continue to Field Mapping
            </button>
          </div>
        )}

        {!ocrResult && !isProcessing && (
          <div className="text-center py-8">
            <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500 mb-2">Waiting for document processing...</p>
            {!apiKey && (
              <p className="text-red-500 text-sm mb-4">Please configure your Mistral API key in settings first</p>
            )}
            <button
              className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              onClick={processOCR}
              disabled={!apiKey}
              data-testid="button-retry-ocr"
            >
              {!apiKey ? "Configure API Key First" : "Start OCR Processing"}
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="text-center py-12">
            <div className="inline-flex items-center space-x-4 bg-blue-50 px-8 py-6 rounded-xl">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
              <div className="text-left">
                <p className="text-lg font-medium text-blue-900">Processing Document...</p>
                <p className="text-sm text-blue-600">Using Mistral AI Vision to extract text</p>
                <div className="mt-2 bg-blue-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full animate-pulse rounded-full" style={{width: '70%'}}></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Document Preview</h3>
          <Eye className="text-gray-400" />
        </div>
        
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50 h-96 flex items-center justify-center">
          {supplierDocument ? (
            <div className="text-center">
              <img
                src={`data:image/jpeg;base64,${supplierDocument}`}
                alt="Supplier Document"
                className="max-w-full max-h-full object-contain"
                data-testid="img-supplier-document"
              />
            </div>
          ) : (
            <p className="text-gray-500">No document uploaded</p>
          )}
        </div>
        
        <div className="mt-4 text-sm text-gray-600">
          <p>• Review the extracted text for accuracy</p>
          <p>• Edit any incorrectly recognized text</p>
          <p>• Ensure all important information is captured</p>
        </div>
      </div>
    </div>
  );
}
