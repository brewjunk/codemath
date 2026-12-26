"""The host may run Python 3.10 or 3.11 (docs/DEPLOY.md). Before 3.12 an f-string's {...} part may not contain a
backslash or reuse the f-string's own quote character, so a module with one fails to import there. Python 3.12+
accepts both silently, so check the token stream."""
import io
import pathlib
import sys
import tokenize

import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _problems(path: pathlib.Path) -> list[str]:
    out, stack = [], []          # stack of [quote, brace_depth]
    toks = tokenize.generate_tokens(io.StringIO(path.read_text(encoding="utf-8")).readline)
    for t in toks:
        inside = any(d > 0 for _, d in stack)
        if t.type == tokenize.FSTRING_START:
            q = t.string.lstrip("rRbBfFuU")
            if inside and any(q[0] == oq[0] for oq, d in stack if d > 0):
                out.append(f"{path.name}:{t.start[0]} nested f-string reuses the outer quote")
            stack.append([q, 0])
            continue
        if t.type == tokenize.FSTRING_END:
            stack.pop()
            continue
        if not stack:
            continue
        if t.type == tokenize.OP and t.string == "{" :
            stack[-1][1] += 1
        elif t.type == tokenize.OP and t.string == "}" and stack[-1][1] > 0:
            stack[-1][1] -= 1
        elif inside:
            if "\\" in t.string:
                out.append(f"{path.name}:{t.start[0]} backslash inside an f-string expression: {t.string[:40]}")
            if t.type == tokenize.STRING and any(t.string.lstrip("rRbBuU")[0] == oq[0] for oq, d in stack if d > 0):
                out.append(f"{path.name}:{t.start[0]} string inside an f-string expression reuses the outer quote")
    return out


@pytest.mark.skipif(sys.version_info < (3, 12), reason="tokenize only exposes f-string parts on 3.12+")
def test_fstrings_parse_on_python_310():
    bad = [p for f in sorted((ROOT / "app").rglob("*.py")) for p in _problems(f)]
    assert not bad, "\n".join(bad)
