import { FieldMapping } from "@shared/schema";

export interface DocumentTemplate {
  content: string;
  placeholders: string[];
}

export class DocumentProcessor {
  static extractPlaceholders(templateContent: string): string[] {
    const fieldMatches = templateContent.match(/\{([^}]+)\}/g);
    return fieldMatches?.map(match => match.slice(1, -1)) || [];
  }

  static fillTemplate(templateContent: string, fieldMappings: FieldMapping[]): string {
    let filledContent = templateContent;
    
    fieldMappings.forEach(mapping => {
      const placeholder = `{${mapping.key}}`;
      const regex = new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      filledContent = filledContent.replace(regex, mapping.value);
    });
    
    return filledContent;
  }

  static generateHTMLPreview(fieldMappings: FieldMapping[]): string {
    const getFieldValue = (key: string): string => {
      const mapping = fieldMappings.find(m => m.key.toLowerCase() === key.toLowerCase());
      return mapping?.value || "N/A";
    };

    return `
      <div style="font-family: Inter, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px;">
        <div style="text-align: center; border-bottom: 2px solid #e5e7eb; padding-bottom: 24px; margin-bottom: 32px;">
          <h1 style="font-size: 28px; font-weight: bold; color: #111827; margin: 0;">
            ${getFieldValue("company_name") || "ACME Chemical Solutions"}
          </h1>
          <p style="font-size: 14px; color: #6b7280; margin: 8px 0 0 0;">123 Industry Lane, Chemical Valley, CV 12345</p>
          <p style="font-size: 14px; color: #6b7280; margin: 4px 0 0 0;">Phone: (555) 123-4567 | Email: info@acmechemical.com</p>
        </div>
        
        <h2 style="font-size: 20px; font-weight: 600; color: #111827; margin: 0 0 24px 0;">
          Supplier Invoice Processing Report
        </h2>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
          <div>
            <p style="font-size: 14px; color: #6b7280; margin: 0 0 8px 0;">Supplier Company:</p>
            <p style="font-weight: 500; color: #111827; margin: 0;">
              ${getFieldValue("supplier_name") || getFieldValue("company_name") || "N/A"}
            </p>
          </div>
          <div>
            <p style="font-size: 14px; color: #6b7280; margin: 0 0 8px 0;">Invoice Number:</p>
            <p style="font-weight: 500; color: #111827; margin: 0;">
              ${getFieldValue("invoice_number") || "N/A"}
            </p>
          </div>
          <div>
            <p style="font-size: 14px; color: #6b7280; margin: 0 0 8px 0;">Invoice Date:</p>
            <p style="font-weight: 500; color: #111827; margin: 0;">
              ${getFieldValue("invoice_date") || getFieldValue("date") || "N/A"}
            </p>
          </div>
          <div>
            <p style="font-size: 14px; color: #6b7280; margin: 0 0 8px 0;">Total Amount:</p>
            <p style="font-weight: 500; color: #111827; margin: 0;">
              ${getFieldValue("total_amount") || getFieldValue("amount") || "N/A"}
            </p>
          </div>
        </div>
        
        <div style="margin-bottom: 24px;">
          <p style="font-size: 14px; color: #6b7280; margin: 0 0 8px 0;">Chemical Products Ordered:</p>
          <p style="font-weight: 500; color: #111827; margin: 0;">
            ${getFieldValue("products") || getFieldValue("chemical_products") || "N/A"}
          </p>
        </div>
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 24px;">
          <p style="font-size: 12px; color: #9ca3af; margin: 0;">
            This document was automatically processed using ChemDoc Processor
          </p>
          <p style="font-size: 12px; color: #9ca3af; margin: 4px 0 0 0;">
            Generated on: ${new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    `;
  }
}
