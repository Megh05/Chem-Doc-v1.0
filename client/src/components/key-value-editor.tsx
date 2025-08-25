import { Plus, Trash2 } from "lucide-react";
import { FieldMapping } from "@shared/schema";

interface KeyValueEditorProps {
  fieldMappings: FieldMapping[];
  onFieldMappingsChange: (mappings: FieldMapping[]) => void;
}

export function KeyValueEditor({ fieldMappings, onFieldMappingsChange }: KeyValueEditorProps) {
  const addField = () => {
    const newMapping: FieldMapping = {
      key: "",
      value: "",
      source: "manual",
    };
    onFieldMappingsChange([...fieldMappings, newMapping]);
  };

  const updateField = (index: number, key: string, value: string) => {
    const updatedMappings = [...fieldMappings];
    updatedMappings[index] = { ...updatedMappings[index], key, value };
    onFieldMappingsChange(updatedMappings);
  };

  const deleteField = (index: number) => {
    const updatedMappings = fieldMappings.filter((_, i) => i !== index);
    onFieldMappingsChange(updatedMappings);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900" data-testid="text-field-mappings">
          Field Mappings
        </h2>
        <button
          className="text-primary hover:text-blue-700 text-sm font-medium"
          onClick={addField}
          data-testid="button-add-field"
        >
          <Plus className="w-4 h-4 mr-1 inline" />
          Add Field
        </button>
      </div>
      
      <div className="space-y-3">
        {fieldMappings.map((field, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg group"
            data-testid={`field-mapping-${index}`}
          >
            <div className="flex-1">
              <input
                type="text"
                className="w-full px-3 py-2 text-sm font-medium text-gray-700 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white rounded"
                placeholder="Field name"
                value={field.key}
                onChange={(e) => updateField(index, e.target.value, field.value)}
                data-testid={`input-field-key-${index}`}
              />
            </div>
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="flex-2">
              <input
                type="text"
                className="w-full px-3 py-2 text-sm text-gray-600 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white rounded"
                placeholder="Field value"
                value={field.value}
                onChange={(e) => updateField(index, field.key, e.target.value)}
                data-testid={`input-field-value-${index}`}
              />
            </div>
            <button
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
              onClick={() => deleteField(index)}
              data-testid={`button-delete-field-${index}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        {fieldMappings.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No field mappings yet.</p>
            <button
              className="mt-2 text-primary hover:text-blue-700 text-sm font-medium"
              onClick={addField}
              data-testid="button-add-first-field"
            >
              Add your first field mapping
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Tips for Field Mapping</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Use descriptive field names that match your template placeholders</li>
          <li>• Values will be inserted into your document template</li>
          <li>• Changes are reflected in the live preview in real-time</li>
        </ul>
      </div>
    </div>
  );
}
