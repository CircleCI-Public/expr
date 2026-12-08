package domains

import _ "embed"

// The raw contents of the pipeline values yaml.
//
// Services that produce pipeline values use it to control and validate
// them.
//
//go:embed resources/com/circleci/expr/domains/pipeline-values.yml
var PipelineValues []byte
