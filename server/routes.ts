import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertTemplateSchema } from "@shared/schema";
import multer from "multer";
import fs from "fs/promises";
import path from "path";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Projects endpoints
  app.get("/api/projects", async (_req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ message: "Invalid project data" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const updates = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, updates);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Templates endpoints
  app.get("/api/templates", async (_req, res) => {
    try {
      const templates = await storage.getAllTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.post("/api/templates", async (req, res) => {
    try {
      const validatedData = insertTemplateSchema.parse(req.body);
      const template = await storage.createTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      res.status(400).json({ message: "Invalid template data" });
    }
  });

  // File upload endpoint
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileBuffer = await fs.readFile(req.file.path);
      const base64Content = fileBuffer.toString('base64');
      
      // Clean up uploaded file
      await fs.unlink(req.file.path);

      res.json({
        filename: req.file.originalname,
        content: base64Content,
        mimetype: req.file.mimetype,
        size: req.file.size
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process file upload" });
    }
  });

  // Mistral Vision OCR endpoint
  app.post("/api/ocr", async (req, res) => {
    try {
      const { content, apiKey } = req.body;
      
      if (!content || !apiKey) {
        return res.status(400).json({ message: "Content and API key required" });
      }

      // Call Mistral Vision API for OCR
      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "mistral-ocr-latest",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Please extract ALL text from this image. Return the text exactly as it appears in the document, preserving the original formatting and structure. Include numbers, dates, company names, addresses, product details, and any other text visible in the image."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${content}`
                  }
                }
              ]
            }
          ],
          temperature: 0.1
        })
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('OCR API Error:', error);
        return res.status(response.status).json({ message: `OCR failed: ${error}` });
      }

      const result = await response.json();
      const extractedText = result.choices[0].message.content;
      
      // Format response to match expected OCRResult schema
      const ocrResult = {
        text: extractedText,
        confidence: 0.9, // Mistral vision models are generally high confidence
        blocks: [{
          text: extractedText,
          confidence: 0.9,
          bbox: [0, 0, 1, 1] // Placeholder bounding box
        }]
      };
      
      res.json(ocrResult);
    } catch (error) {
      console.error('OCR Processing Error:', error);
      res.status(500).json({ message: "OCR processing failed" });
    }
  });

  // Mistral LLM field mapping endpoint
  app.post("/api/llm-mapping", async (req, res) => {
    try {
      const { text, templateFields, apiKey } = req.body;
      
      if (!text || !templateFields || !apiKey) {
        return res.status(400).json({ message: "Text, template fields, and API key required" });
      }

      const prompt = `Extract and map the following information from the supplier document text to the template fields:

Document Text:
${text}

Template Fields to Fill:
${templateFields.join(", ")}

Please provide a JSON response with field mappings in this format:
{
  "mappings": [
    {
      "field": "field_name",
      "value": "extracted_value",
      "confidence": 0.95,
      "reasoning": "explanation of why this mapping was chosen"
    }
  ]
}

Only map fields where you can find relevant information in the document. Use high confidence (0.8+) only when you're certain about the mapping.`;

      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "mistral-large-latest",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.1,
          response_format: { type: "json_object" }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        return res.status(response.status).json({ message: `LLM mapping failed: ${error}` });
      }

      const result = await response.json();
      const mappings = JSON.parse(result.choices[0].message.content);
      res.json(mappings);
    } catch (error) {
      res.status(500).json({ message: "LLM mapping failed" });
    }
  });

  // Test API connection endpoint
  app.post("/api/test-connection", async (req, res) => {
    try {
      const { apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ message: "API key required" });
      }

      const response = await fetch("https://api.mistral.ai/v1/models", {
        headers: {
          "Authorization": `Bearer ${apiKey}`
        }
      });

      if (!response.ok) {
        return res.status(401).json({ message: "Invalid API key" });
      }

      res.json({ message: "Connection successful" });
    } catch (error) {
      res.status(500).json({ message: "Connection test failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
