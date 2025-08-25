import { ZoomIn, ZoomOut, Eye } from "lucide-react";
import { FieldMapping } from "@shared/schema";
import { useState } from "react";

interface DocumentPreviewProps {
  fieldMappings: FieldMapping[];
  template: string;
}

export function DocumentPreview({ fieldMappings, template }: DocumentPreviewProps) {
  const [zoom, setZoom] = useState(0.8);

  const getFieldValue = (key: string): string => {
    const mapping = fieldMappings.find(m => m.key.toLowerCase() === key.toLowerCase());
    return mapping?.value || `{${key}}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900" data-testid="text-document-preview">
          Document Preview
        </h2>
        <div className="flex items-center space-x-2">
          <button
            className="px-3 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="w-3 h-3 mr-1 inline" />
            Zoom Out
          </button>
          <button
            className="px-3 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            onClick={() => setZoom(Math.min(1.5, zoom + 0.1))}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="w-3 h-3 mr-1 inline" />
            Zoom In
          </button>
        </div>
      </div>
      
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white" style={{ minHeight: "600px" }}>
        <div 
          className="p-8 bg-white" 
          style={{ transform: `scale(${zoom})`, transformOrigin: "top left", width: `${100/zoom}%` }}
          data-testid="document-preview-content"
        >
          {/* Company Letterhead */}
          <div className="mb-8">
            <div className="text-center border-b border-gray-300 pb-4 mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                {getFieldValue("company_name") || "ACME Chemical Solutions"}
              </h1>
              <p className="text-sm text-gray-600">123 Industry Lane, Chemical Valley, CV 12345</p>
              <p className="text-sm text-gray-600">Phone: (555) 123-4567 | Email: info@acmechemical.com</p>
            </div>
          </div>
          
          {/* Document Content */}
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Supplier Invoice Processing Report
              </h2>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Supplier Company:</p>
                <p className="font-medium text-gray-900" data-testid="preview-company-name">
                  {getFieldValue("supplier_name") || getFieldValue("company_name") || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Invoice Number:</p>
                <p className="font-medium text-gray-900" data-testid="preview-invoice-number">
                  {getFieldValue("invoice_number") || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Invoice Date:</p>
                <p className="font-medium text-gray-900" data-testid="preview-invoice-date">
                  {getFieldValue("invoice_date") || getFieldValue("date") || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Amount:</p>
                <p className="font-medium text-gray-900" data-testid="preview-total-amount">
                  {getFieldValue("total_amount") || getFieldValue("amount") || "N/A"}
                </p>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-gray-600 mb-2">Chemical Products Ordered:</p>
              <p className="font-medium text-gray-900" data-testid="preview-products">
                {getFieldValue("products") || getFieldValue("chemical_products") || "N/A"}
              </p>
            </div>

            {/* Additional Fields */}
            {fieldMappings.filter(f => 
              !["supplier_name", "company_name", "invoice_number", "invoice_date", "date", "total_amount", "amount", "products", "chemical_products"].includes(f.key.toLowerCase())
            ).map((field, index) => (
              <div key={index}>
                <p className="text-sm text-gray-600 mb-2">{field.key}:</p>
                <p className="font-medium text-gray-900" data-testid={`preview-${field.key}`}>
                  {field.value || "N/A"}
                </p>
              </div>
            ))}
            
            <div className="border-t border-gray-200 pt-4 mt-6">
              <p className="text-xs text-gray-500">
                This document was automatically processed using ChemDoc Processor
              </p>
              <p className="text-xs text-gray-500">
                Generated on: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2 text-gray-600">
          <Eye className="w-4 h-4" />
          <span className="text-sm">Live Preview - Updates automatically as you edit fields</span>
        </div>
      </div>
    </div>
  );
}
