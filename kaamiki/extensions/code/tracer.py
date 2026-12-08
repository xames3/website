"""\
Walkthrough Tracer
==================

Author: Akshay Mestry <xa@mes3.dev>
Created on: 12 September 2026
Last updated on: 08 December 2026

Run a snippet and record what it does, one line at a time. The limits
of a run are not a sandbox. The snippet runs as the user of the build,
so it can read what that user can read, also the environment of the
build (on Linux through `/proc`). It can also write to other places and
connect to the network. It needs a POSIX system, Linux or macOS. The
runner is a separate script that runs with `-s -P`, so neither the user
site nor the working directory is on its path. Comprehensions are
inlined since Python 3.12, so `co_positions` tells their lines apart.

https://docs.python.org/3/library/sys.html#sys.settrace

https://docs.python.org/3/library/resource.html#resource.setrlimit

https://peps.python.org/pep-0709/
https://github.com/torvalds/linux/blob/master/include/uapi/linux/prctl.h
"""

import contextlib
import ctypes
import functools
import hashlib
import json
import os
import signal
import subprocess
import sys
import tempfile
import time
import typing as t

SHORT: t.Final[int] = 28
FULL: t.Final[int] = 480
POLL: t.Final[float] = 0.1
POSIX: t.Final[bool] = (
    os.name == "posix"
    and hasattr(os, "killpg")
    and hasattr(signal, "SIGKILL")
    and hasattr(signal, "SIGSTOP")
)
PR_SET_CHILD_SUBREAPER: t.Final[int] = 36
EXHAUSTED: t.Final[frozenset[int]] = frozenset(
    -getattr(signal, name) for name in ("SIGXCPU",) if hasattr(signal, name)
)
KILLED: t.Final[frozenset[int]] = frozenset(
    -getattr(signal, name) for name in ("SIGKILL",) if hasattr(signal, name)
)
OVERSIZED: t.Final[frozenset[int]] = frozenset(
    -getattr(signal, name) for name in ("SIGXFSZ",) if hasattr(signal, name)
)


class Trace(t.TypedDict):
    """What the tracer records, before it becomes steps."""

    events: list[dict[str, t.Any]]
    error: dict[str, t.Any] | None
    tail: str
    truncated: bool
    seen: list[str]
    deps: list[str]
    peak: int


RUNNER: t.Final[str] = r"""
import ast
import builtins
import io
import json
import os
import re
import signal
import sys
import sysconfig

with open(sys.argv[1]) as fd:
    job = json.load(fd)

try:
    import resource
except ImportError:
    resource = None

for limit_name, soft, hard in (
    ("RLIMIT_AS", job["memory"], job["memory"]),
    ("RLIMIT_CPU", job["cpu"], job["cpu"] + 1),
    ("RLIMIT_FSIZE", job["written"], job["written"]),
    ("RLIMIT_CORE", 0, 0),
):
    if resource is not None and hasattr(resource, limit_name):
        try:
            resource.setrlimit(getattr(resource, limit_name), (soft, hard))
        except (ValueError, OSError):
            pass
if hasattr(signal, "SIGXFSZ"):
    signal.signal(signal.SIGXFSZ, signal.SIG_DFL)

for entry in job["pythonpath"]:
    sys.path.insert(0, entry)

filename = "<code-explain>"
watch = job["watch"]
limit = job["limit"]
events = []
seen = set()
state = {"frames": 0, "truncated": False}
last = {}
spans = []
positions = {}
addresses = {}
buffer = io.StringIO()
ADDRESS = re.compile(r" at 0x[0-9a-fA-F]+")
HIDDEN = ("<genexpr>",)
INLINED = (ast.ListComp, ast.SetComp, ast.DictComp)
SHORT = job["short"]
FULL = job["full"]
ITEMS = 4
SHELLS = {
    list: "[%s]",
    tuple: "(%s)",
    set: "{%s}",
    frozenset: "frozenset({%s})",
    dict: "{%s}",
}


def steady(text):
    def label(match):
        found = addresses.setdefault(match.group(0), len(addresses) + 1)
        return " at 0x%x" % found

    return ADDRESS.sub(label, text)


def flat(text):
    return " ".join(steady(text).split())


def clip(text, width):
    if len(text) <= width:
        return text
    head = width // 2
    tail = max(0, width - head - 3)
    return text[:head] + "..." + (text[-tail:] if tail else "")


def abridge(value, text):
    kind = type(value)
    if kind in SHELLS and len(value) > ITEMS:
        if kind is dict:
            pairs = (next(iter(value.items())), next(reversed(value.items())))
            ends = [
                clip(flat(repr(key)), 10) + ": " + clip(flat(repr(item)), 10)
                for key, item in pairs
            ]
        else:
            items = list(value) if kind in (set, frozenset) else value
            ends = [clip(flat(repr(end)), 12) for end in (items[0], items[-1])]
        return SHELLS[kind] % (ends[0] + ", ..., " + ends[1])
    return clip(text, SHORT)


def show(value):
    try:
        text = flat(repr(value))
    except Exception as exc:
        return ["<unrepresentable %s>" % exc.__class__.__name__, None]
    try:
        short = abridge(value, text)
    except Exception:
        short = clip(text, SHORT)
    full = clip(text, FULL)
    return [full, None if short == full else short]


def describe(exc):
    text = flat(str(exc))
    return exc.__class__.__name__ + (": " + text if text else "")


PART = re.compile(r"\.([A-Za-z_]\w*)|\[([^\]]+)\]")


def reach(scope, name):
    head = re.match(r"[A-Za-z_]\w*", name).group(0)
    if head not in scope:
        return False, None
    value = scope[head]
    for attr, key in PART.findall(name[len(head):]):
        try:
            if attr:
                value = getattr(value, attr)
                continue
            try:
                key = ast.literal_eval(key)
            except (ValueError, SyntaxError):
                key = scope[key]
            value = value[key]
        except Exception:
            return False, None
    return True, value


def snapshot(frame):
    scope = frame.f_locals
    rows = []
    for key in watch:
        found, value = reach(scope, key)
        if found:
            seen.add(key)
            rows.append([key] + show(value) + [id(value)])
    return rows


def drain():
    written = buffer.getvalue()
    if written:
        buffer.seek(0)
        buffer.truncate(0)
    return steady(written)


def imported():
    skip = {
        os.path.join(os.path.realpath(path), "")
        for key, path in sysconfig.get_paths().items()
        if key in ("stdlib", "platstdlib", "purelib", "platlib")
    }
    found = set()
    for module in list(sys.modules.values()):
        path = getattr(module, "__file__", None)
        if not path or not os.path.isfile(path):
            continue
        path = os.path.realpath(path)
        if not any(path.startswith(prefix) for prefix in skip):
            found.add(path)
    return sorted(found)


def peak():
    if resource is None:
        return 0
    most = max(
        resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
        resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss,
    )
    return most if sys.platform == "darwin" else most * 1024


def finish(error):
    with open(sys.argv[2], "w") as fd:
        json.dump(
            {
                "events": events,
                "error": error,
                "tail": drain(),
                "truncated": state["truncated"],
                "seen": sorted(seen),
                "deps": imported(),
                "peak": peak(),
            },
            fd,
        )


def ask(prompt=""):
    sys.stdout.write(str(prompt))
    line = sys.stdin.readline()
    if not line:
        raise EOFError("EOF when reading a line")
    sys.stdout.write(line if line.endswith("\n") else line + "\n")
    return line.removesuffix("\n")


def inlined(frame, ident):
    if not spans or ident not in last:
        return False
    code = frame.f_code
    if code not in positions:
        positions[code] = list(code.co_positions())
    index = frame.f_lasti // 2
    if index >= len(positions[code]):
        return False
    line, end, col, stop = positions[code][index]
    if None in (line, end, col, stop):
        return False
    for top, left, bottom, right in spans:
        if (top, left) <= (line, col) and (end, stop) <= (bottom, right):
            return top <= last[ident] <= bottom
    return False


def record(frame, event, arg, ident, resumed=False):
    if len(events) >= limit:
        sys.settrace(None)
        state["truncated"] = True
        finish(None)
        os._exit(0)
    last[ident] = frame.f_lineno
    row = {
        "event": event,
        "line": frame.f_lineno,
        "frame": ident,
        "vars": snapshot(frame),
        "out": drain(),
    }
    scope = frame.f_locals
    if frame.f_code.co_name == "<module>" or (
        "__qualname__" in scope and "__module__" in scope
    ):
        row["module"] = True
    if resumed:
        row["resumed"] = True
    if event == "return":
        row["ret"] = show(arg)
    events.append(row)


def follow(ident):
    def local(frame, event, arg):
        if event == "line" and inlined(frame, ident):
            return local
        if event in ("line", "return"):
            record(frame, event, arg, ident)
        return local

    local.ident = ident
    return local


def tracer(frame, event, arg):
    code = frame.f_code
    if code.co_filename != filename:
        return None
    if code.co_name in HIDDEN and not job["comprehensions"]:
        return None
    ident = getattr(frame.f_trace, "ident", None)
    resumed = ident is not None
    if not resumed:
        state["frames"] += 1
        ident = state["frames"]
    record(frame, event, arg, ident, resumed)
    return follow(ident)


if not job["comprehensions"]:
    try:
        tree = ast.parse(job["code"])
    except SyntaxError:
        tree = None
    for node in ast.walk(tree) if tree is not None else ():
        if isinstance(node, INLINED):
            start = (node.lineno, node.col_offset)
            spans.append((*start, node.end_lineno, node.end_col_offset))

sys.stdin = io.StringIO(job["stdin"])
builtins.input = ask
scope = {"__name__": "__main__"}
error = None
if job["setup"]:
    try:
        exec(compile(job["setup"], "<setup>", "exec"), scope)
    except BaseException as exc:
        text = "a setup that failed with " + describe(exc)
        error = {"text": text, "line": None}

if error is None:
    stdout, stderr = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = buffer
    try:
        code = compile(job["code"], filename, "exec")
        sys.settrace(tracer)
        exec(code, scope)
    except BaseException as exc:
        error = {"text": describe(exc), "line": None}
        tb = exc.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == filename:
                error["line"] = tb.tb_lineno
                error["frame"] = getattr(tb.tb_frame.f_trace, "ident", None)
                error["vars"] = snapshot(tb.tb_frame)
            tb = tb.tb_next
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = stdout, stderr

finish(error)
"""


def shorten(text: str, width: int) -> str:
    """Cut a value to its two ends.

    :param text: The value, as it prints.
    :param width: The maximum number of characters, with the ellipsis.
    :return: The full value when it fits, else the cut value.
    """
    if len(text) <= width:
        return text
    head = width // 2
    tail = max(0, width - head - 3)
    return text[:head] + "..." + (text[-tail:] if tail else "")


def show(text: str) -> tuple[str, str | None]:
    """Give a value in its two lengths, as the runner does.

    :param text: The value, as it prints.
    :return: The full value cut to `FULL`, and the value cut to
        `SHORT`, or `None` when it did not need a cut.
    """
    whole = shorten(" ".join(text.split()), FULL)
    cut = shorten(whole, SHORT)
    return whole, None if cut == whole else cut


def overuse(memory_limit: int) -> str:
    """Say that a run used more memory than its limit.

    :param memory_limit: The bytes of memory that it had.
    :return: The reason, as one line.
    """
    return f"a run that used more than {memory_limit >> 20} MB of memory"


def failed(reason: str) -> Trace:
    """Give an empty trace and the reason.

    :param reason: What went wrong.
    :return: An empty trace, with the reason as its error.
    """
    return {
        "events": [],
        "error": {"text": reason, "line": None},
        "tail": "",
        "truncated": False,
        "seen": [],
        "deps": [],
        "peak": 0,
    }


def execute(
    code: str,
    setup: str,
    stdin: str,
    watch: list[str],
    limit: int,
    timeout: int,
    pythonpath: list[str],
    *,
    comprehensions: bool,
    memory_limit: int,
    output_limit: int,
    python: str | None = None,
    cache: str | None = None,
) -> Trace:
    """Run the snippet with a tracer and record what it does.

    :param code: The snippet to trace.
    :param setup: The code to run first, without a trace.
    :param stdin: What `input()` reads, one line at a time.
    :param watch: The names to keep, in the sequence that they show. An
        empty list keeps none.
    :param limit: How many events to record before it stops.
    :param timeout: How long the snippet can run, in seconds of the
        processor and of the clock.
    :param pythonpath: The directories to put first on `sys.path`.
    :param comprehensions: Whether to go into comprehensions, which
        each have their own frame.
    :param memory_limit: The bytes of memory that all its processes can
        use together. The system holds each process to it, where the
        system takes the limit. The build also measures the resident
        size while the snippet runs, and the peak of the runner at the
        end.
    :param output_limit: The bytes that each file it writes can take,
        also what it prints.
    :param python: The interpreter to run it with. The default is the
        interpreter of the build.
    :param cache: A folder to keep the trace in. The same snippet,
        options, interpreter and packages get it again, while the files
        that it imported do not change. A trace that raised an error is
        not kept.
    :return: The trace, with what went wrong. The snippet runs in its
        own subprocess, so it cannot change the memory of the build,
        but it can write each file that the user of the build can
        write. The answer comes back through a file, and what the
        snippet prints goes to a file with a limit. At the end, `reap`
        stops each process that the snippet started.
    """
    job: dict[str, t.Any] = {
        "code": code,
        "setup": setup,
        "stdin": stdin,
        "watch": watch,
        "limit": limit,
        "pythonpath": pythonpath,
        "comprehensions": comprehensions,
        "short": SHORT,
        "full": FULL,
        "memory": memory_limit,
        "cpu": timeout,
        "written": output_limit,
    }
    if not POSIX:
        return failed(
            f"a run on {sys.platform}, which isn't a POSIX system like"
            " Linux or macOS"
        )
    key = ""
    if cache:
        seen = fingerprint(python)
        if seen:
            blob = json.dumps([job, RUNNER, seen], sort_keys=True)
            key = hashlib.sha256(blob.encode()).hexdigest()
            kept = recall(cache, key)
            if kept is not None:
                return kept
    with tempfile.TemporaryDirectory(prefix="kaamiki-") as here:
        path = os.path.join(here, "job.json")
        answer = os.path.join(here, "answer.json")
        printed = os.path.join(here, "printed.txt")
        with open(path, "w") as fd:
            json.dump(job, fd)
        command = [
            python or sys.executable,
            "-s",
            "-P",
            "-c",
            RUNNER,
            path,
            answer,
        ]
        try:
            status, overused = launch(
                command, here, printed, timeout, memory_limit
            )
        except OSError as exc:
            return failed(
                f"a run that couldn't start {python or sys.executable}: {exc}"
            )
        if overused:
            return failed(overuse(memory_limit))
        if status is None:
            return failed(f"a run that went past its {timeout}s")
        try:
            with open(answer) as fd:
                result = t.cast("Trace", json.load(fd))
        except OSError, json.JSONDecodeError:
            return failed(verdict(status, printed, timeout, output_limit))
        if result["peak"] > memory_limit:
            return failed(overuse(memory_limit))
    if cache and key and result["error"] is None:
        remember(cache, key, result)
    return result


def launch(
    command: list[str],
    here: str,
    printed: str,
    timeout: int,
    memory_limit: int,
) -> tuple[int | None, bool]:
    """Start the runner, keep it in its limits and clean up after it.

    :param command: The command line of the runner.
    :param here: The temporary directory, which is also the working
        directory of the runner.
    :param printed: The file for the output of the runner, where
        `RLIMIT_FSIZE` limits it. A pipe would need the memory of the
        build.
    :param timeout: How long it can run, in seconds.
    :param memory_limit: The bytes of memory that the runner and its
        processes can use together.
    :return: How it ended, negative for a signal or `None` when the
        time ended, and whether it stopped for its memory.
    :raises OSError: When it cannot start or its memory cannot be read.
    """
    before = children(processes(), {os.getpid()})
    adopt(on=True)
    try:
        with (
            open(printed, "wb") as log,
            subprocess.Popen(  # noqa: S603
                command,
                stdout=log,
                stderr=subprocess.STDOUT,
                cwd=here,
                env=bare_environment(here),
                stdin=subprocess.DEVNULL,
                start_new_session=True,
            ) as process,
        ):
            try:
                outcome = supervise(process, before, timeout, memory_limit)
            finally:
                reap(process, before)
    finally:
        adopt(on=False)
    return outcome


def supervise(
    process: subprocess.Popen[bytes],
    before: set[int],
    timeout: int,
    memory_limit: int,
) -> tuple[int | None, bool]:
    """Wait for the runner, and watch the clock and its memory.

    :param process: The runner.
    :param before: The processes of the build from before the runner
        started, which are not of the snippet.
    :param timeout: How long it can run, in seconds.
    :param memory_limit: The bytes of memory that it can use with its
        children. The resident size is read each `POLL` seconds, also
        where the system ignores `RLIMIT_AS`, as macOS does.
    :return: How it ended, negative for a signal or `None` when the
        time or the memory ended, and whether it was the memory. A run
        that ends between two reads is found from its peak.
    :raises OSError: When the memory of a process cannot be read.
    """
    me = os.getpid()
    deadline = time.monotonic() + timeout
    while True:
        left = deadline - time.monotonic()
        try:
            return process.wait(timeout=max(0.0, min(POLL, left))), False
        except subprocess.TimeoutExpired:
            pass
        if time.monotonic() >= deadline:
            return None, False
        table = processes()
        family = descendants(table, children(table, {me}) - before)
        if resident(family) > memory_limit:
            return None, True


@functools.cache
def fingerprint(python: str | None) -> str:
    """Describe the interpreter and the packages of a snippet.

    :param python: The interpreter. The default is the interpreter of
        the build.
    :return: A digest of its version and of each installed package, or
        an empty string when it gave no answer.
    """
    code = (
        "import importlib.metadata as m, sys\n"
        "print(sys.version)\n"
        "print(*sorted(f'{d.metadata[\"Name\"]}=={d.version}'"
        " for d in m.distributions()), sep='\\n')\n"
    )
    try:
        done = subprocess.run(  # noqa: S603
            [python or sys.executable, "-s", "-P", "-c", code],
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
            env=bare_environment(tempfile.gettempdir()),
            stdin=subprocess.DEVNULL,
        )
    except OSError, subprocess.TimeoutExpired:
        return ""
    if done.returncode:
        return ""
    return hashlib.sha256(done.stdout.encode()).hexdigest()


def digest(path: str) -> str | None:
    """Hash the contents of a file.

    :param path: The file.
    :return: The digest, or `None` when the file cannot be read.
    """
    try:
        with open(path, "rb") as fd:
            return hashlib.sha256(fd.read()).hexdigest()
    except OSError:
        return None


def recall(folder: str, key: str) -> Trace | None:
    """Get a kept trace, if the files that it imported did not change.

    :param folder: The cache folder.
    :param key: The name of the kept trace.
    :return: The `Trace`, or `None` when there is none or it is old.
    """
    try:
        with open(os.path.join(folder, f"{key}.json")) as fd:
            kept = json.load(fd)
        for path, was in kept["deps"].items():
            if digest(path) != was:
                return None
        if set(kept["trace"]) != Trace.__required_keys__:
            return None
        return t.cast("Trace", kept["trace"])
    except OSError, ValueError, KeyError, TypeError, AttributeError:
        return None


def remember(folder: str, key: str, trace: Trace) -> None:
    """Keep a trace with the digests of the files that it imported.

    :param folder: The cache folder. It is made if it is not there.
    :param key: The name to keep the trace with.
    :param trace: The trace.
    """
    deps: dict[str, str] = {}
    for path in trace["deps"]:
        was = digest(path)
        if was is None:
            return
        deps[path] = was
    temp = ""
    try:
        os.makedirs(folder, exist_ok=True)
        fd, temp = tempfile.mkstemp(dir=folder, suffix=".tmp")
        with os.fdopen(fd, "w") as out:
            json.dump({"trace": trace, "deps": deps}, out)
        os.replace(temp, os.path.join(folder, f"{key}.json"))
    except OSError:
        if temp:
            with contextlib.suppress(OSError):
                os.unlink(temp)


def adopt(*, on: bool) -> None:
    """Make the build adopt the orphans of the snippet.

    :param on: Whether to adopt them, with `PR_SET_CHILD_SUBREAPER`.
        Then a child that leaves its parent stays for the build to find
        and stop. Only Linux does this. On other systems, it does
        nothing.
    """
    if sys.platform == "linux":
        with contextlib.suppress(AttributeError, OSError):
            ctypes.CDLL(None).prctl(PR_SET_CHILD_SUBREAPER, int(on), 0, 0, 0)


def ps(*arguments: str) -> tuple[int, str] | None:
    """Ask `ps` about the processes, when there is no `/proc`.

    :param arguments: The arguments for `ps`.
    :return: The id of the `ps` and what it printed, or `None` when it
        could not run.
    """
    try:
        with subprocess.Popen(  # noqa: S603
            ["ps", *arguments],  # noqa: S607
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            env=bare_environment(tempfile.gettempdir()),
            stdin=subprocess.DEVNULL,
        ) as process:
            try:
                printed, _ = process.communicate(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()
                return None
            return process.pid, printed
    except OSError:
        return None


def processes() -> dict[int, int]:
    """Give each process with its parent, from `/proc` or `ps`.

    :return: The ids, each with the id of its parent, or nothing on a
        system without the two.
    """
    table: dict[int, int] = {}
    if not os.path.isdir("/proc/self"):
        asked = ps("-A", "-o", "pid=,ppid=")
        for line in (asked[1] if asked else "").splitlines():
            with contextlib.suppress(ValueError):
                pid, parent = line.split()
                table[int(pid)] = int(parent)
        if asked:
            table.pop(asked[0], None)
        return table
    with contextlib.suppress(OSError):
        for entry in os.listdir("/proc"):
            if not entry.isdigit():
                continue
            with (
                contextlib.suppress(OSError, ValueError, IndexError),
                open(f"/proc/{entry}/stat") as fd,
            ):
                table[int(entry)] = int(
                    fd.read().rpartition(")")[2].split()[1]
                )
    return table


def resident(pids: set[int]) -> int:
    """Add the memory that some processes hold in RAM.

    :param pids: The processes.
    :return: Their resident size together, in bytes.
    :raises OSError: When the system has no `/proc` and no `ps` that
        tells the size.
    """
    if not pids:
        return 0
    total = 0
    if os.path.isdir("/proc/self"):
        page = os.sysconf("SC_PAGE_SIZE")
        for pid in pids:
            with (
                contextlib.suppress(OSError, ValueError, IndexError),
                open(f"/proc/{pid}/statm") as fd,
            ):
                total += int(fd.read().split()[1]) * page
        return total
    asked = ps("-o", "rss=", "-p", ",".join(map(str, sorted(pids))))
    if asked is None:
        raise OSError(
            "can't read the memory a process holds, expected /proc or ps,"
            " got neither"
        )
    return (
        sum(int(field) for field in asked[1].split() if field.isdigit()) * 1024
    )


def children(table: dict[int, int], parents: set[int]) -> set[int]:
    """Find the children of some processes.

    :param table: Each process with its parent, from `processes`.
    :param parents: The processes whose children to find.
    :return: The processes whose parent is one of them.
    """
    return {pid for pid, parent in table.items() if parent in parents}


def descendants(table: dict[int, int], roots: set[int]) -> set[int]:
    """Find some processes and all the processes that they started.

    :param table: Each process with its parent, from `processes`.
    :param roots: The processes to start from.
    :return: The roots, their children, the children of those, and so
        on.
    """
    found = set(roots)
    while more := children(table, found) - found:
        found |= more
    return found


def send(pid: int, number: int) -> None:
    """Send a signal to a process, if it is there and it is ours.

    :param pid: The process.
    :param number: The signal.
    """
    with contextlib.suppress(ProcessLookupError, PermissionError):
        os.kill(pid, number)


def reap(process: subprocess.Popen[bytes], before: set[int]) -> None:
    """Stop each process that the snippet left, also its children.

    :param process: The runner, which leads its own process group. The
        group is stopped, and the process table is walked down from the
        new children of the build, because a child can leave the group
        (see `adopt`). Each process found stops before any is killed,
        so that none starts another. When `ps` and `/proc` both fail,
        only the group is stopped.
    :param before: The processes of the build from before the runner
        started, which are not of the snippet.
    """
    me = os.getpid()
    stopped: set[int] = set()
    while True:
        table = processes()
        found = descendants(table, children(table, {me}) - before) - stopped
        if not found:
            break
        for pid in found:
            send(pid, signal.SIGSTOP)
        stopped |= found
    for pid in stopped:
        send(pid, signal.SIGKILL)
    with contextlib.suppress(ProcessLookupError, PermissionError):
        os.killpg(process.pid, signal.SIGKILL)
    for pid in stopped - {process.pid}:
        with contextlib.suppress(ChildProcessError):
            os.waitpid(pid, 0)
    process.wait()


def bare_environment(home: str) -> dict[str, str]:
    """Make the small environment that a snippet runs in.

    :param home: The temporary directory.
    :return: The environment.
    """
    return {
        "HOME": home,
        "LANG": "C.UTF-8",
        "LC_ALL": "C.UTF-8",
        "MKL_NUM_THREADS": "1",
        "OMP_NUM_THREADS": "1",
        "OPENBLAS_NUM_THREADS": "1",
        "PATH": os.defpath,
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONHASHSEED": "0",
        "PYTHONIOENCODING": "utf-8",
        "TMPDIR": home,
    }


def verdict(status: int, printed: str, timeout: int, output_limit: int) -> str:
    """Say why a snippet gave no answer.

    :param status: How the runner ended, negative for a signal.
    :param printed: The file with its output.
    :param timeout: The time that it had, in seconds.
    :param output_limit: The bytes that each file it wrote could take,
        also what it printed.
    :return: The reason, as one line.
    """
    if status in EXHAUSTED:
        return f"a run that went past its {timeout}s"
    if status in OVERSIZED:
        return f"a run that printed or wrote more than {output_limit >> 20} MB"
    if status in KILLED:
        return "a run that was killed, most likely for running out of memory"
    ended = tail(printed, 400)
    if ended:
        return f"a run that ended with: {ended}"
    return "a run that produced nothing"


def tail(path: str, width: int) -> str:
    """Read the end of a file.

    :param path: The file.
    :param width: How many characters to keep.
    :return: The end of its text, trimmed, or an empty string when it
        cannot be read.
    """
    try:
        with open(path, "rb") as fd:
            fd.seek(0, os.SEEK_END)
            fd.seek(max(0, fd.tell() - width * 4))
            end = fd.read()
    except OSError:
        return ""
    return end.decode(errors="replace").strip()[-width:]


def replay(trace: Trace, wanted: frozenset[str]) -> list[dict[str, t.Any]]:
    """Change a trace into the steps that a reader walks through.

    :param trace: What `execute` gave.
    :param wanted: The events to make steps of.
    :return: The steps, in the sequence that they ran.
    """
    events = list(trace["events"])
    error = trace["error"]
    raised = error is not None and error.get("line") is not None
    unwound = ""
    while raised and events and events[-1]["event"] == "return":
        unwound = events.pop()["out"] + unwound
    frames: dict[int, dict[str, t.Any]] = {}
    fresh: dict[int, set[str]] = {}
    steps: list[dict[str, t.Any]] = []
    out = ""
    for event in events:
        ident = event["frame"]
        rows = {row[0]: row for row in event["vars"]}
        frame = frames.setdefault(
            ident, {"line": event["line"], "values": {}, "where": {}}
        )
        if event["event"] == "call" and not event.get("resumed"):
            changed = set(rows)
            frame["where"].update(dict.fromkeys(rows, event["line"]))
        else:
            changed = {
                name
                for name, row in rows.items()
                if frame["values"].get(name) != (row[1], row[3])
            }
            frame["where"].update(dict.fromkeys(changed, frame["line"]))
        for name in set(frame["where"]) - set(rows):
            del frame["where"][name]
        frame["values"] = {
            name: (row[1], row[3]) for name, row in rows.items()
        }
        frame["line"] = event["line"]
        fresh.setdefault(ident, set()).update(changed)
        out += event["out"]
        kind = event["event"]
        module = event.get("module", False)
        if kind not in wanted or (module and kind == "call"):
            continue
        if module and kind == "return" and not (out or fresh.get(ident)):
            continue
        taken = fresh.pop(ident, set())
        returned = kind == "return" and not module
        steps.append(
            {
                "line": event["line"],
                "vars": [
                    [name, frame["where"][name], row[1], row[2], name in taken]
                    for name, row in rows.items()
                ],
                "out": out,
                "ret": event["ret"] if returned else None,
                "error": None,
            }
        )
        out = ""
    if error is not None and raised:
        steps.append(fault(error, frames, fresh, out + unwound))
        out = ""
    if steps and not trace["truncated"]:
        steps[-1]["out"] += out + trace["tail"]
    return steps


def fault(
    error: dict[str, t.Any],
    frames: dict[int, dict[str, t.Any]],
    fresh: dict[int, set[str]],
    out: str,
) -> dict[str, t.Any]:
    """Write the step where a snippet fails.

    :param error: The exception, as the runner reported it.
    :param frames: Where the values of each frame were last set.
    :param fresh: The changes that do not show yet, for each frame.
    :param out: What the snippet printed before it failed.
    :return: The step.
    """
    ident: int | None = error.get("frame")
    frame: dict[str, t.Any] = {
        "line": error["line"],
        "values": {},
        "where": {},
    }
    taken: set[str] = set()
    if ident is not None:
        frame = frames.get(ident, frame)
        taken = fresh.pop(ident, set())
    rows = {row[0]: row for row in error.get("vars") or []}
    taken |= {
        name
        for name, row in rows.items()
        if frame["values"].get(name) != (row[1], row[3])
    }
    text = error["text"]
    cut = shorten(text, 60)
    return {
        "line": error["line"],
        "vars": [
            [
                name,
                frame["where"].get(name, frame["line"]),
                row[1],
                row[2],
                name in taken,
            ]
            for name, row in rows.items()
        ],
        "out": out,
        "ret": None,
        "error": [shorten(text, FULL), None if cut == text else cut],
    }


def collapse(steps: list[dict[str, t.Any]]) -> list[dict[str, t.Any]]:
    """Remove the steps that do not change the page.

    :param steps: The steps as replayed, in sequence.
    :return: The steps to walk through. A step that only moves the
        highlight in a note that shows already, or that no note covers,
        is removed, and the step before it stays.
    """
    kept: list[dict[str, t.Any]] = []
    for step in steps:
        if kept:
            last = kept[-1]
            before = [var[:4] for var in last["vars"]]
            if (
                [var[:4] for var in step["vars"]] == before
                and step["note"] in (None, last["note"])
                and not step["out"]
                and step["ret"] is None
                and step["error"] is None
            ):
                continue
        kept.append(step)
    return kept
