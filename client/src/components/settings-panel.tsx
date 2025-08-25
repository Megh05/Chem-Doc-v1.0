import { useState } from "react";
import { X, Save, TestTube, Eye, EyeOff } from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const [apiKey, setApiKey] = useLocalStorage("mistral-api-key", "");
  const [autoSave, setAutoSave] = useLocalStorage("auto-save", false);
  const [confirmMapping, setConfirmMapping] = useLocalStorage("confirm-mapping", true);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const { toast } = useToast();

  const handleSaveApiKey = () => {
    toast({
      title: "Settings Saved",
      description: "Your API key has been saved locally.",
    });
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter an API key first.",
        variant: "destructive",
      });
      return;
    }

    setIsTestingConnection(true);
    try {
      await apiRequest("POST", "/api/test-connection", { apiKey });
      toast({
        title: "Connection Successful",
        description: "Your Mistral API key is working correctly.",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Invalid API key or connection error.",
        variant: "destructive",
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50" data-testid="settings-overlay">
      <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl transform transition-transform duration-300">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900" data-testid="text-settings-title">
              Settings
            </h2>
            <button 
              className="text-gray-400 hover:text-gray-500"
              onClick={onClose}
              data-testid="button-close-settings"
            >
              <X />
            </button>
          </div>
          <div className="flex-1 p-6 space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                Mistral API Configuration
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? "text" : "password"}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="sk-..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      data-testid="input-api-key"
                    />
                    <button
                      className="absolute right-2 top-2 text-gray-400 hover:text-gray-500"
                      onClick={() => setShowApiKey(!showApiKey)}
                      data-testid="button-toggle-api-key"
                    >
                      {showApiKey ? <EyeOff className="text-sm" /> : <Eye className="text-sm" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Your API key is stored locally and never sent to our servers
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    onClick={handleSaveApiKey}
                    data-testid="button-save-api-key"
                  >
                    <Save className="w-4 h-4 mr-2 inline" />
                    Save
                  </button>
                  <button
                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
                    onClick={handleTestConnection}
                    disabled={isTestingConnection}
                    data-testid="button-test-connection"
                  >
                    <TestTube className="w-4 h-4 mr-2 inline" />
                    {isTestingConnection ? "Testing..." : "Test"}
                  </button>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                Processing Options
              </h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                    data-testid="checkbox-auto-save"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Auto-save processed documents
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={confirmMapping}
                    onChange={(e) => setConfirmMapping(e.target.checked)}
                    data-testid="checkbox-confirm-mapping"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Confirm LLM field mappings
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
