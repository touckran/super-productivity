import {
  ConfigFormSection,
  LimitedFormlyFieldConfig,
} from '../../../../features/config/global-config.model';
import { IssueProviderOdoo } from '../../issue.model';
import { ISSUE_PROVIDER_COMMON_FORM_FIELDS } from '../../common-issue-form-stuff.const';
import { OdooCfg } from './odoo.model';
import { T } from '../../../../t.const';

export const DEFAULT_ODOO_CFG: OdooCfg = {
  isEnabled: false,
  host: '',
  database: '',
  user: '',
  password: '',
  odooScopeProjectIds: null,
};

export const ODOO_CONFIG_FORM: LimitedFormlyFieldConfig<IssueProviderOdoo>[] = [
  {
    key: 'host',
    type: 'input',
    templateOptions: {
      label: 'Host',
      type: 'url',
      pattern: /^.+\/.+?$/i,
      required: true,
      description: 'e.g. https://odoo.example.com',
    },
  },
  {
    key: 'database',
    type: 'input',
    templateOptions: {
      label: 'Database',
      type: 'text',
      required: true,
    },
  },
  {
    key: 'user',
    type: 'input',
    templateOptions: {
      label: 'Username',
      type: 'text',
      required: true,
    },
  },
  {
    key: 'password',
    type: 'input',
    templateOptions: {
      label: 'Password or API Key',
      type: 'password',
      required: true,
    },
  },
  {
    key: 'odooScopeProjectIds',
    type: 'input',
    templateOptions: {
      label: 'Limit to Odoo Project ID(s) (Optional, comma separated)',
      type: 'text',
    },
  },
  {
    type: 'collapsible',
    props: { label: 'Advanced Config' },
    fieldGroup: [...ISSUE_PROVIDER_COMMON_FORM_FIELDS],
  },
];

export const ODOO_CONFIG_FORM_SECTION: ConfigFormSection<IssueProviderOdoo> = {
  title: 'Odoo',
  key: 'ODOO',
  customSection: 'ODOO_CFG',
  items: ODOO_CONFIG_FORM,
  help: 'Configure your Odoo connection. You need to enable JSON-RPC access if not already available.',
};
