import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { OdooCfg } from './odoo.model';
import { OdooIssue } from './odoo-issue.model';

@Injectable({
  providedIn: 'root',
})
export class OdooApiService {
  private _http = inject(HttpClient);

  private _jsonRpc(
    cfg: OdooCfg,
    service: string,
    method: string,
    args: any[] = [],
    kwargs: any = {},
  ): Observable<any> {
    const url = `${cfg.host.replace(/\/$/, '')}/jsonrpc`;
    const body = {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        service,
        method,
        args,
        kwargs,
      },
      id: Math.floor(Math.random() * 1000),
    };

    return this._http.post<any>(url, body).pipe(
      catchError((err) => {
        console.error('Odoo JSON-RPC Error', err);
        return throwError({
          message: 'Network error or invalid Odoo URL',
          original: err,
        });
      }),
      map((res) => {
        if (res.error) {
          throw res.error;
        }
        return res.result;
      }),
    );
  }

  authenticate(cfg: OdooCfg): Observable<number> {
    return this._jsonRpc(cfg, 'common', 'login', [cfg.database, cfg.user, cfg.password]);
  }

  searchTasks(cfg: OdooCfg, query: string = ''): Observable<OdooIssue[]> {
    return this.authenticate(cfg).pipe(
      switchMap((uid) => {
        if (!uid) {
          throw new Error('Authentication failed');
        }

        const domain: any[] = [['name', 'ilike', query]];
        // Only fetch open tasks by default if needed, for now just search by name
        if (cfg.odooScopeProjectIds) {
          const projectIds = String(cfg.odooScopeProjectIds)
            .split(',')
            .map((p) => p.trim())
            .filter((p) => p);
          if (projectIds.length === 1) {
            domain.push(['project_id', '=', Number(projectIds[0])]);
          } else if (projectIds.length > 1) {
            domain.push(['project_id', 'in', projectIds.map(Number)]);
          }
        }

        const fields = [
          'name',
          'project_id',
          'description',
          'user_id',
          'stage_id',
          'priority',
          'kanban_state',
          'date_deadline',
          'planned_hours',
          'effective_hours',
        ];

        return this._jsonRpc(cfg, 'object', 'execute_kw', [
          cfg.database,
          uid,
          cfg.password,
          'project.task',
          'search_read',
          [domain],
          { fields: fields, limit: 50 },
        ]);
      }),
      map((tasks: any[]) => {
        return tasks.map((t) => ({
          ...t,
          id: t.id,
          wasUpdated: false,
          comments: [],
        })) as OdooIssue[];
      }),
    );
  }

  getTaskById(cfg: OdooCfg, id: number): Observable<OdooIssue> {
    return this.authenticate(cfg).pipe(
      switchMap((uid) => {
        if (!uid) {
          throw new Error('Authentication failed');
        }
        const fields = [
          'name',
          'project_id',
          'description',
          'user_id',
          'stage_id',
          'priority',
          'kanban_state',
          'date_deadline',
          'planned_hours',
          'effective_hours',
        ];
        return this._jsonRpc(cfg, 'object', 'execute_kw', [
          cfg.database,
          uid,
          cfg.password,
          'project.task',
          'read',
          [[id]],
          { fields: fields },
        ]);
      }),
      map((res: any[]) => {
        if (res && res.length > 0) {
          return {
            ...res[0],
            wasUpdated: false,
            comments: [],
          } as OdooIssue;
        }
        throw new Error('Task not found');
      }),
    );
  }
}
