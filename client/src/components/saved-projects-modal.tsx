import { useState } from "react";
import { X, FolderOpen, Trash2, Download } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Project } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SavedProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowProjects: () => void;
}

export function SavedProjectsModal({ isOpen, onClose, onShowProjects }: SavedProjectsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    enabled: isOpen,
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project Deleted",
        description: "The project has been removed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const loadProject = async (project: Project) => {
    // In a real implementation, you would load the project data into the main interface
    toast({
      title: "Project Loaded",
      description: `Loaded project: ${project.name}`,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40" data-testid="saved-projects-overlay">
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-96 overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900" data-testid="text-saved-projects">
                Saved Projects
              </h2>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={onClose}
                data-testid="button-close-saved-projects"
              >
                <X />
              </button>
            </div>
          </div>
          
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading projects...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-8">
                <FolderOpen className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500">No saved projects yet.</p>
                <p className="text-gray-400 text-sm mt-1">
                  Complete a document processing workflow to save your first project.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    data-testid={`project-${project.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <FolderOpen className="text-gray-400" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-900" data-testid={`project-name-${project.id}`}>
                          {project.name}
                        </p>
                        <p className="text-xs text-gray-500" data-testid={`project-date-${project.id}`}>
                          Saved on {new Date(project.updatedAt!).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        className="text-primary hover:text-blue-700 text-sm font-medium"
                        onClick={() => loadProject(project)}
                        data-testid={`button-load-${project.id}`}
                      >
                        Load
                      </button>
                      <button
                        className="text-red-500 hover:text-red-700"
                        onClick={() => deleteProjectMutation.mutate(project.id)}
                        disabled={deleteProjectMutation.isPending}
                        data-testid={`button-delete-${project.id}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
