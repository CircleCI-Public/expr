import type { Variable } from './editor.ts';
import { pipelineValueFields } from './pipeline-values.generated.ts';

export { pipelineValueFields };

/**
 * Whether a pipeline value is current, planned for deprecation, or
 * deprecated.
 */
export type PipelineValueStatus =
  | 'active'
  | 'deprecation_planned'
  | 'deprecated';

/** A provider whose pipelines can populate a pipeline value. */
export type PipelineValueProvider =
  | 'github_app'
  | 'github_server'
  | 'github_oauth'
  | 'bitbucket_cloud'
  | 'origin'
  | 'gitlab'
  | 'forgejo';

/** A field in the pipeline values registry. */
export interface PipelineValueField {
  /**
   * The name of the pipeline value. A name ending `.*` stands for any name
   * with that prefix.
   */
  readonly name: string;
  /** The scalar type of the value, e.g. string, boolean, uint or uuid. */
  readonly type: string;
  /** Constraints on, and interpretations of, the value. */
  readonly domain?: string;
  readonly description?: string;
  /** The field is not publicly documented. */
  readonly private?: true;
  /** Whether the field is current, planned for deprecation, or deprecated. */
  readonly status: PipelineValueStatus;
  /** The date, YYYY-MM-DD, the field is, or is planned to be, deprecated. */
  readonly deprecatedAt?: string;
  /** The field that replaces this deprecated one. */
  readonly replacedBy?: string;
  /** The providers whose pipelines populate the field at least sometimes. */
  readonly supportedProviders: readonly PipelineValueProvider[];
}

/**
 * The pipeline values as editor variables. Private fields are hidden from
 * completion. Deprecated fields are deprecated variables, which produce
 * warnings; fields planned for deprecation produce info diagnostics.
 */
export function pipelineValueVariables(): Variable[] {
  return pipelineValueFields.map((f) => {
    const variable: Variable = {
      name: f.name,
      detail: f.type,
      ...(f.description === undefined ? {} : { info: f.description }),
      ...(f.private === true ? { hidden: true } : {}),
    };
    const replacement =
      f.replacedBy === undefined ? '' : `, use "${f.replacedBy}" instead`;
    switch (f.status) {
      case 'active':
        return variable;
      case 'deprecated':
        return {
          ...variable,
          deprecated: `"${f.name}" is deprecated since ${f.deprecatedAt}${replacement}`,
        };
      case 'deprecation_planned':
        return {
          ...variable,
          pendingDeprecation: `"${f.name}" will be deprecated on ${f.deprecatedAt}${replacement}`,
        };
    }
  });
}
