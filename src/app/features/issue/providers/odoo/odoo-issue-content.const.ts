import { T } from '../../../../t.const';
import {
  IssueContentConfig,
  IssueFieldType,
} from '../../issue-content/issue-content.model';
import { OdooIssue } from './odoo-issue.model';

export const ODOO_ISSUE_CONTENT_CONFIG: IssueContentConfig<OdooIssue> = {
  issueType: 'ODOO' as const,
  fields: [
    {
      label: T.F.ISSUE.ISSUE_CONTENT.SUMMARY,
      type: IssueFieldType.LINK,
      value: (issue: OdooIssue) => issue.name,
      getLink: (issue: OdooIssue) => issue.url || '',
    },
    {
      label: T.F.ISSUE.ISSUE_CONTENT.STATUS,
      value: (issue: OdooIssue) => (issue.stage_id ? issue.stage_id[1] : 'Unknown'),
      type: IssueFieldType.TEXT,
    },
    {
      label: T.F.ISSUE.ISSUE_CONTENT.ASSIGNEE,
      type: IssueFieldType.TEXT,
      value: (issue: OdooIssue) => (issue.user_id ? issue.user_id[1] : undefined),
      isVisible: (issue: OdooIssue) => !!issue.user_id,
    },
    {
      label: T.F.ISSUE.ISSUE_CONTENT.DESCRIPTION,
      value: (issue: OdooIssue) =>
        typeof issue.description === 'string' ? issue.description : '',
      type: IssueFieldType.MARKDOWN,
      isVisible: (issue: OdooIssue) => !!issue.description,
    },
  ],
  getIssueUrl: (issue) => issue.url || '',
};
