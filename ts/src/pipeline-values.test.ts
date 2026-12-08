import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  pipelineValueFields,
  pipelineValueVariables,
} from './pipeline-values.ts';

const undocumentedGitLab = ['action', 'project_id', 'tag'].map(
  (n) => `pipeline.trigger_parameters.gitlab.${n}`,
);

describe('pipeline values', () => {
  it('are generated from the registry', () => {
    const branch = pipelineValueFields.find(
      (f) => f.name === 'pipeline.git.branch',
    );
    assert.equal(branch?.type, 'string');
    assert.equal(branch?.domain, 'git-branches');
    assert.deepEqual(branch?.supportedProviders, [
      'github_app',
      'github_server',
      'github_oauth',
      'bitbucket_cloud',
      'origin',
      'gitlab',
      'forgejo',
    ]);
  });

  it('hide private fields', () => {
    const vcsType = pipelineValueVariables().find(
      (v) => v.name === 'pipeline.vcs.type',
    );
    assert.equal(vcsType?.hidden, true);
  });

  it('are deprecated by their status', () => {
    const variable = (name: string) =>
      pipelineValueVariables().find((v) => v.name === name);

    const active = variable('pipeline.git.branch');
    assert.equal(active?.deprecated, undefined);
    assert.equal(active?.pendingDeprecation, undefined);

    const planned = variable('pipeline.trigger_parameters.gitlab.branch');
    assert.equal(planned?.deprecated, undefined);
    assert.equal(
      planned?.pendingDeprecation,
      '"pipeline.trigger_parameters.gitlab.branch" will be deprecated on 2027-03-01',
    );

    const deprecated = variable('pipeline.trigger_source');
    assert.equal(
      deprecated?.deprecated,
      '"pipeline.trigger_source" is deprecated since 2026-08-01, use "pipeline.trigger.type" instead',
    );
    assert.equal(deprecated?.pendingDeprecation, undefined);
  });

  it('deprecate the trigger parameters, except the webhook body and the documented GitLab ones', () => {
    for (const f of pipelineValueFields) {
      if (!f.name.startsWith('pipeline.trigger_parameters.')) {
        continue;
      }
      if (f.name === 'pipeline.trigger_parameters.webhook.body') {
        assert.equal(f.status, 'active', f.name);
      } else if (
        f.name.startsWith('pipeline.trigger_parameters.gitlab.') &&
        !undocumentedGitLab.includes(f.name)
      ) {
        assert.equal(f.status, 'deprecation_planned', f.name);
        assert.equal(f.deprecatedAt, '2027-03-01', f.name);
      } else {
        assert.equal(f.status, 'deprecated', f.name);
      }
    }
  });
});
