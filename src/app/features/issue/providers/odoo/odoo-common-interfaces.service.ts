import { Injectable } from '@angular/core';
import { IssueServiceInterface } from '../../issue-service-interface';
import {
  IssueIntegrationCfg,
  IssueData,
  IssueDataReduced,
  SearchResultItem,
} from '../../issue.model';
import { IssueTask, Task } from '../../../../features/tasks/task.model';
import { OdooCfg } from './odoo.model';
import { OdooApiService } from './odoo-api.service';
import { first } from 'rxjs/operators';
import { OdooIssue, OdooIssueReduced } from './odoo-issue.model';
import { IssueProviderService } from '../../issue-provider.service';

@Injectable({
  providedIn: 'root',
})
export class OdooCommonInterfacesService implements IssueServiceInterface {
  constructor(
    private _odooApiService: OdooApiService,
    private _issueProviderService: IssueProviderService,
  ) {}

  isEnabled(cfg: IssueIntegrationCfg): boolean {
    return (cfg as OdooCfg).isEnabled;
  }

  async testConnection(cfg: IssueIntegrationCfg): Promise<boolean> {
    try {
      const uid = await this._odooApiService
        .authenticate(cfg as OdooCfg)
        .pipe(first())
        .toPromise();
      return !!uid;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  // Poll for updates every 5 minutes if auto-poll is enabled
  pollInterval = 5 * 60 * 1000;

  async issueLink(issueId: string | number, issueProviderId: string): Promise<string> {
    const provider = await this._issueProviderService
      .getCfgOnce$(issueProviderId, 'ODOO')
      .toPromise();
    const cfg = provider as OdooCfg;
    if (!cfg) {
      return '';
    }
    return `${cfg.host}/web#id=${issueId}&model=project.task&view_type=form`;
  }

  async getById(id: string | number, issueProviderId: string): Promise<IssueData | null> {
    const provider = await this._issueProviderService
      .getCfgOnce$(issueProviderId, 'ODOO')
      .toPromise();
    if (!provider) {
      return null;
    }
    return this._odooApiService
      .getTaskById(provider as OdooCfg, id as number)
      .toPromise();
  }

  getAddTaskData(issueData: IssueDataReduced): IssueTask {
    const odooIssue = issueData as OdooIssueReduced;
    return {
      title: odooIssue.name,
      additionalFields: {
        issuePoints: odooIssue.project_id ? undefined : undefined,
      },
    } as any;
  }

  async searchIssues(
    searchTerm: string,
    issueProviderId: string,
  ): Promise<SearchResultItem[]> {
    const provider = await this._issueProviderService
      .getCfgOnce$(issueProviderId, 'ODOO')
      .toPromise();
    if (!provider) {
      return [];
    }
    const tasks = await this._odooApiService
      .searchTasks(provider as OdooCfg, searchTerm)
      .toPromise();
    if (!tasks) {
      return [];
    }
    return tasks.map((task) => ({
      title: task.name,
      issueType: 'ODOO',
      issueData: task,
    }));
  }

  async getFreshDataForIssueTask(task: Task): Promise<{
    taskChanges: Partial<Task>;
    issue: IssueData;
    issueTitle: string;
  } | null> {
    if (!task.issueProviderId || !task.issueId) {
      return null;
    }
    const provider = await this._issueProviderService
      .getCfgOnce$(task.issueProviderId, 'ODOO')
      .toPromise();
    if (!provider) {
      return null;
    }
    const issue = await this._odooApiService
      .getTaskById(provider as OdooCfg, Number(task.issueId))
      .toPromise();
    if (!issue) {
      return null;
    }

    return {
      taskChanges: {
        title: issue.name,
      },
      issue: issue,
      issueTitle: issue.name,
    };
  }

  async getFreshDataForIssueTasks(tasks: Task[]): Promise<
    {
      task: Task;
      taskChanges: Partial<Task>;
      issue: IssueData;
    }[]
  > {
    const results: {
      task: Task;
      taskChanges: Partial<Task>;
      issue: IssueData;
    }[] = [];

    for (const task of tasks) {
      const data = await this.getFreshDataForIssueTask(task);
      if (data) {
        results.push({
          task,
          taskChanges: data.taskChanges,
          issue: data.issue,
        });
      }
    }
    return results;
  }
}
