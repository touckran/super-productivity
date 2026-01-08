// import { IssueProviderKey } from '../../issue.model';

export interface OdooIssue {
  id: number;
  // Odoo "project.task" fields
  name: string;
  project_id: [number, string] | false; // [id, name]
  description: string | false;
  user_id: [number, string] | false; // Assigned to
  stage_id: [number, string] | false; // Status
  priority: string | false; // '0', '1'
  kanban_state: 'normal' | 'done' | 'blocked';
  date_deadline: string | false; // YYYY-MM-DD
  planned_hours: number;
  effective_hours: number; // Time spent
  // Helper to store the URL if we construct it
  url?: string;
  // Standard properties we might map
  wasUpdated: boolean;
  comments: any[]; // Todo define
}

export interface OdooIssueReduced {
  id: number;
  name: string;
  project_id: [number, string] | false;
  stage_id: [number, string] | false;
  priority: string | false;
}
