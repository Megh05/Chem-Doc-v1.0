import { useRef } from "react";
import { CloudUpload, FileText, File, X } from "lucide-react";

interface DocumentUploadProps {
  supplierDocument: string | null;
  template: string | null;
  onSupplierDocumentChange: (document: string | null) => void;
  onTemplateChange: (template: string | null) => void;
  onProcessDocuments: () => void;
  canProcess: boolean;
}

export function DocumentUpload({
  supplierDocument,
  template,
  onSupplierDocumentChange,
  onTemplateChange,
  onProcessDocuments,
  canProcess,
}: DocumentUploadProps) {
  const supplierFileRef = useRef<HTMLInputElement>(null);
  const templateFileRef = useRef<HTMLInputElement>(null);

  const handleSupplierUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (50MB limit)
      const maxSize = 50 * 1024 * 1024; // 50MB in bytes
      if (file.size > maxSize) {
        alert("File is too large. Please select a file smaller than 50MB.");
        event.target.value = ''; // Clear the input
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string)?.split(',')[1];
        onSupplierDocumentChange(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (50MB limit)
      const maxSize = 50 * 1024 * 1024; // 50MB in bytes
      if (file.size > maxSize) {
        alert("File is too large. Please select a file smaller than 50MB.");
        event.target.value = ''; // Clear the input
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string)?.split(',')[1];
        onTemplateChange(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-document-upload">
          Document Upload
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supplier Document
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
              onClick={() => supplierFileRef.current?.click()}
              data-testid="button-upload-supplier"
            >
              <CloudUpload className="mx-auto text-3xl text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                Drop your supplier document here or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Supports PDF, PNG, JPG, TIFF
              </p>
            </div>
            <input
              ref={supplierFileRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.tiff"
              onChange={handleSupplierUpload}
              className="hidden"
              data-testid="input-supplier-file"
            />
            {supplierDocument && (
              <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <FileText className="text-green-500" />
                  <span className="text-sm text-green-700" data-testid="text-supplier-filename">
                    Supplier document uploaded
                  </span>
                  <button
                    className="ml-auto text-green-500 hover:text-green-700"
                    onClick={() => onSupplierDocumentChange(null)}
                    data-testid="button-remove-supplier"
                  >
                    <X className="text-sm" />
                  </button>
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Template
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
              onClick={() => templateFileRef.current?.click()}
              data-testid="button-upload-template"
            >
              <File className="mx-auto text-3xl text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                Drop your Word template here or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Supports DOCX files with {} placeholders
              </p>
            </div>
            <input
              ref={templateFileRef}
              type="file"
              accept=".docx"
              onChange={handleTemplateUpload}
              className="hidden"
              data-testid="input-template-file"
            />
            {template && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <File className="text-blue-500" />
                  <span className="text-sm text-blue-700" data-testid="text-template-filename">
                    Template uploaded
                  </span>
                  <button
                    className="ml-auto text-blue-500 hover:text-blue-700"
                    onClick={() => onTemplateChange(null)}
                    data-testid="button-remove-template"
                  >
                    <X className="text-sm" />
                  </button>
                </div>
              </div>
            )}
          </div>
          <button
            className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onProcessDocuments}
            disabled={!canProcess}
            data-testid="button-process-documents"
          >
            <span className="mr-2">✨</span>
            Process Documents
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Getting Started</h3>
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
              1
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Upload Supplier Document</p>
              <p className="text-xs text-gray-500">
                Upload the chemical supplier invoice or document you want to process
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
              2
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Upload Company Template</p>
              <p className="text-xs text-gray-500">
                Upload your Word template with {} placeholders for field mapping
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              3
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Review & Export</p>
              <p className="text-xs text-gray-500">
                Review extracted data and export your branded document
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
