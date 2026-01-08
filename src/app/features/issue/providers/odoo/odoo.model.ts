// import { BaseIssueProviderCfg } from '../../issue.model';

export interface BaseIssueProviderCfg {
  isEnabled: boolean;
}

export interface OdooCfg extends BaseIssueProviderCfg {
  host: string;
  database: string;
  user: string;
  // Password or API Key
  password: string;
  // Default project to search in (optional)
  odooScopeProjectIds?: string | null | false;
}
