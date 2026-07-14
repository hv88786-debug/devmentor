/**
 * Types for the DevMentor blueprint API.
 *
 * These mirror `schemas/blueprint_request.py` and
 * `schemas/blueprint_response.py` on the backend field-for-field (same
 * camelCase JSON aliases), so the API layer and UI never need to
 * remap data.
 */

export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";

export interface BlueprintRequest {
  idea: string;
  experience: ExperienceLevel;
  preferredStack: string;
  projectType: string;
}

export interface Overview {
  summary: string;
  estimatedTime: string;
  difficulty: string;
  complexity: string;
  recommendedStack: string[];
  expectedOutcome: string;
}

export interface TechStackItem {
  id: string;
  label: string;
  role: string;
}

export interface ArchitectureLayer {
  title: string;
  body: string;
}

export interface Architecture {
  layers: ArchitectureLayer[];
}

export interface FolderNode {
  name: string;
  file?: boolean;
  children?: FolderNode[];
}

export interface DatabaseTable {
  name: string;
  fields: string[];
  relation: string;
}

export interface DatabaseSchema {
  tables: DatabaseTable[];
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
}

export interface FrontendPage {
  path: string;
  desc: string;
}

export interface Frontend {
  pages: FrontendPage[];
  components: string[];
  protectedRoutes: string[];
  stateManagement: string;
}

export interface AuthRole {
  role: string;
  access: string;
}

export interface Authentication {
  loginFlow: string[];
  jwt: string;
  roles: AuthRole[];
}

export interface DeployTarget {
  title: string;
  body: string;
}

export interface EnvVar {
  name: string;
  desc: string;
}

export interface Deployment {
  targets: DeployTarget[];
  envVars: EnvVar[];
}

export type PathStepStatus = "done" | "current" | "todo";

export interface PathStep {
  id: string;
  label: string;
  status: PathStepStatus;
  time: string;
  difficulty: string;
  tasks: string[];
  mistakes: string[];
  tips: string[];
}

export interface BlueprintResponse {
  overview: Overview;
  techStack: TechStackItem[];
  architecture: Architecture;
  folderStructure: FolderNode;
  database: DatabaseSchema;
  apis: ApiEndpoint[];
  frontend: Frontend;
  authentication: Authentication;
  security: string[];
  deployment: Deployment;
  pathTracker: PathStep[];
}
