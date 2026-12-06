import * as assert from "assert";
import { HEADER, isJBangHeader } from "../../src/JBangDirectives";
import { findDepsInsertLine, isJBangFile } from "../../src/JBangUtils";

// See https://github.com/jbangdev/jbang/issues/2351
suite("JBang header detection", () => {
  const olderHeader = '///usr/bin/env jbang "$0" "$@" ; exit $?';
  const execHeader = '///usr/bin/env true; exec jbang "$0" "$@"';
  const bootstrapHeader =
    '///usr/bin/env true; command -v jbang >/dev/null 2>&1 || { echo "Bootstrapping JBang..." >&2; }; exec jbang "$0" "$@"';

  test("recognizes older, exec-based and bootstrap headers", () => {
    assert.ok(isJBangHeader(olderHeader));
    assert.ok(isJBangHeader(execHeader));
    assert.ok(isJBangHeader(bootstrapHeader));
  });

  test("ignores env headers for other tools", () => {
    assert.ok(!isJBangHeader('///usr/bin/env true; exec python3 "$0" "$@"'));
    assert.ok(!isJBangHeader("// just a comment"));
  });

  test("a file whose only marker is the exec header is a JBang file", () => {
    assert.ok(isJBangFile(`${execHeader}\nclass Hello {}`));
    assert.ok(isJBangFile(`${olderHeader}\nclass Hello {}`));
    assert.ok(!isJBangFile("class Hello {}"));
  });

  test("new //DEPS go below either header", () => {
    assert.strictEqual(findDepsInsertLine([execHeader, "", "class Hello {}"]), 1);
    assert.strictEqual(findDepsInsertLine([olderHeader, "", "class Hello {}"]), 1);
    assert.strictEqual(findDepsInsertLine([execHeader, "//DEPS a:b:1", "class Hello {}"]), 2);
  });

  test("header completion offers the exec-based header", () => {
    assert.strictEqual(HEADER.name, execHeader);
  });
});
