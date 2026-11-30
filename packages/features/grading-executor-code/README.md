# Code grading executor

Private GameGuild integration package. EMC00 currently delivers only the pure
request/receipt/failure contracts. The running worker still lives at
`tools/emception/grading`; its extraction, build and consumer migration belong
to EMC01. No new runtime or historical-backend support is claimed by this package.

`@game-guild/grading-executor-code/contracts` describes the existing schema-1
process protocol. Definition validation and academic policy remain in their
domain owners. The envelope schema checks transport shape and the current
official identity; it deliberately does not claim to validate the whole exercise.
The receipt guard verifies hashes/counts without calculating a grade or exposing
private source/output. This server integration must not enter learner bundles.

The generic compiler, workspace and technical test engine remain in the
independent Emception packages. Production imports are restricted to declared
public coding and SDK exports, required Node tooling and protocol dependencies.
The executor does not depend on UI, app routes, authentication or grading policy.
