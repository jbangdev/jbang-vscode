import * as assert from "assert";
import {
  jbangCommandLine,
  windowsShellType,
  WindowsShellType,
} from "../../src/utils/shellCommand";

// See https://github.com/jbangdev/jbang-vscode/issues/188
suite("Shell command lines", () => {
  test("classifies Windows shells", () => {
    const cases: [string, WindowsShellType][] = [
      ["C:\\Windows\\System32\\cmd.exe", WindowsShellType.CMD],
      ["C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe", WindowsShellType.POWER_SHELL],
      ["C:\\Program Files\\PowerShell\\7\\pwsh.exe", WindowsShellType.POWER_SHELL],
      ["C:\\Program Files\\Git\\bin\\bash.exe", WindowsShellType.GIT_BASH],
      ["C:\\msys64\\usr\\bin\\bash.exe", WindowsShellType.GIT_BASH],
      ["C:\\cygwin64\\bin\\bash.exe", WindowsShellType.GIT_BASH],
      ["C:\\Windows\\System32\\bash.exe", WindowsShellType.WSL],
      ["C:\\WINDOWS\\system32\\wsl.exe", WindowsShellType.WSL],
      ["C:\\tools\\nu.exe", WindowsShellType.OTHERS],
    ];
    for (const [path, expected] of cases) {
      assert.strictEqual(windowsShellType(path), expected, path);
    }
  });

  const cmd = "C:\\Users\\tako\\.jbang\\bin\\jbang.cmd";
  const spacedCmd = "C:\\Program Files\\jbang\\bin\\jbang.cmd";
  const file = '"c:\\Temp\\aesh\\test.java"';

  test("bash on Windows runs the jbang shell script with forward slashes", () => {
    assert.strictEqual(
      jbangCommandLine(cmd, file, "win32", WindowsShellType.GIT_BASH),
      '"C:/Users/tako/.jbang/bin/jbang" "c:\\Temp\\aesh\\test.java"'
    );
    assert.strictEqual(
      jbangCommandLine(spacedCmd, file, "win32", WindowsShellType.GIT_BASH),
      '"C:/Program Files/jbang/bin/jbang" "c:\\Temp\\aesh\\test.java"'
    );
    assert.strictEqual(
      jbangCommandLine("jbang", file, "win32", WindowsShellType.GIT_BASH),
      'jbang "c:\\Temp\\aesh\\test.java"'
    );
  });

  test("cmd quotes jbang.cmd", () => {
    assert.strictEqual(
      jbangCommandLine(spacedCmd, file, "win32", WindowsShellType.CMD),
      '"C:\\Program Files\\jbang\\bin\\jbang.cmd" "c:\\Temp\\aesh\\test.java"'
    );
    assert.strictEqual(
      jbangCommandLine("jbang", file, "win32", WindowsShellType.CMD),
      'jbang "c:\\Temp\\aesh\\test.java"'
    );
  });

  test("PowerShell uses the call operator instead of cmd /c", () => {
    assert.strictEqual(
      jbangCommandLine(spacedCmd, file, "win32", WindowsShellType.POWER_SHELL),
      '& "C:\\Program Files\\jbang\\bin\\jbang.cmd" "c:\\Temp\\aesh\\test.java"'
    );
    assert.strictEqual(
      jbangCommandLine("jbang", file, "win32", WindowsShellType.POWER_SHELL),
      '& "jbang" "c:\\Temp\\aesh\\test.java"'
    );
  });

  test("other shells quote the executable", () => {
    assert.strictEqual(
      jbangCommandLine(spacedCmd, file, "win32", WindowsShellType.OTHERS),
      '"C:\\Program Files\\jbang\\bin\\jbang.cmd" "c:\\Temp\\aesh\\test.java"'
    );
  });

  test("macOS and Linux quote the executable unless it is the bare jbang", () => {
    assert.strictEqual(
      jbangCommandLine("/Users/me/my tools/jbang/bin/jbang", '"/tmp/hello.java"', "darwin", WindowsShellType.OTHERS),
      '"/Users/me/my tools/jbang/bin/jbang" "/tmp/hello.java"'
    );
    assert.strictEqual(
      jbangCommandLine("jbang", '"/tmp/hello.java"', "linux", WindowsShellType.OTHERS),
      'jbang "/tmp/hello.java"'
    );
  });
});
