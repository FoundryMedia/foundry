"""The static-iac runner role trusts the OIDC subject the repo actually presents.

A repo created with GitHub's ``use_immutable_subject`` sends
``repo:<owner>@<owner-id>/<repo>@<repo-id>:ref:...`` and never the name-only
form. A generated role that trusted the name form was denied at
``sts:AssumeRoleWithWebIdentity`` on the repo's first OIDC deploy (foundry-mcp,
2026-12-21). The generator now uses the prefix GitHub reports; a name-form repo
keeps byte-identical output.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import pytest

from foundry_cli.core.project.manifest import load_manifest_from_path
from foundry_cli.generators import static_iac
from foundry_cli.generators.static_iac import (
    generate_static_iac,
    lookup_oidc_sub_prefix,
    resolve_spec,
)

REPO = "FoundryMedia/foundry-mcp"
NAME_PREFIX = "repo:FoundryMedia/foundry-mcp"
IMMUTABLE_PREFIX = "repo:FoundryMedia@208840895/foundry-mcp@1503798123"


def _manifest(tmp_path: Path, iac_extra: dict | None = None):
    iac = {
        "domain": "os.example.app",
        "hostedZoneId": "Z0000000000000000000",
        "stackPath": "ci/iac/prod",
    }
    iac.update(iac_extra or {})
    data = {
        "name": "Foundry",
        "ci": {
            "state": {"bucket": "state-bucket", "region": "us-east-2"},
            "environments": {"prod": {"branch": "main"}},
        },
        "services": {
            "orb": {
                "repository": REPO,
                "deploy": {"strategy": "static", "iac": iac},
            }
        },
    }
    path = tmp_path / "platform.json"
    path.write_text(json.dumps(data), encoding="utf-8")
    return load_manifest_from_path(path)


def _never(repo: str) -> str | None:
    raise AssertionError(f"lookup must not run for {repo}")


def test_no_lookup_keeps_the_name_form(tmp_path):
    spec = resolve_spec(_manifest(tmp_path), "orb")
    assert spec.oidc_subjects == (f"{NAME_PREFIX}:ref:refs/heads/main",)
    assert spec.oidc_subject_source == "default"


def test_immutable_repo_gets_the_id_bearing_subject(tmp_path):
    asked = []

    def lookup(repo: str) -> str:
        asked.append(repo)
        return IMMUTABLE_PREFIX

    spec = resolve_spec(_manifest(tmp_path), "orb", "prod", lookup)
    assert asked == [REPO]
    assert spec.oidc_subjects == (f"{IMMUTABLE_PREFIX}:ref:refs/heads/main",)
    assert spec.oidc_subject_source == "github"


def test_name_form_repo_output_is_byte_identical(tmp_path):
    manifest = _manifest(tmp_path)
    _, without = generate_static_iac(manifest, "orb")
    spec, with_lookup = generate_static_iac(manifest, "orb", "prod", lambda _r: NAME_PREFIX)
    assert with_lookup == without
    assert spec.oidc_subject_source == "github"


def test_immutable_subject_reaches_the_generated_variables(tmp_path):
    _, files = generate_static_iac(
        _manifest(tmp_path), "orb", "prod", lambda _r: IMMUTABLE_PREFIX
    )
    assert f'"{IMMUTABLE_PREFIX}:ref:refs/heads/main"' in files["variables.tf"]
    assert f'"{NAME_PREFIX}:ref:refs/heads/main"' not in files["variables.tf"]


def test_manifest_subjects_win_and_skip_the_lookup(tmp_path):
    pinned = ["repo:FoundryMedia/foundry-mcp:environment:prod"]
    spec = resolve_spec(_manifest(tmp_path, {"oidcSubjects": pinned}), "orb", "prod", _never)
    assert spec.oidc_subjects == tuple(pinned)
    assert spec.oidc_subject_source == "manifest"


def test_no_answer_falls_back_to_the_name_form_and_says_so(tmp_path):
    spec = resolve_spec(_manifest(tmp_path), "orb", "prod", lambda _r: None)
    assert spec.oidc_subjects == (f"{NAME_PREFIX}:ref:refs/heads/main",)
    # "default" is what makes the command print its note.
    assert spec.oidc_subject_source == "default"


@pytest.mark.parametrize(
    "reported",
    [
        "repo:SomeoneElse@1/foundry-mcp@2",
        "repo:FoundryMedia@208840895/other-repo@7",
        "repository_owner:FoundryMedia",
        "repo:FoundryMedia/foundry-mcp/extra",
    ],
)
def test_a_prefix_for_another_repo_is_refused(tmp_path, reported):
    with pytest.raises(ValueError, match="does not name that repository"):
        resolve_spec(_manifest(tmp_path), "orb", "prod", lambda _r: reported)


def test_prefix_match_ignores_case(tmp_path):
    spec = resolve_spec(
        _manifest(tmp_path), "orb", "prod",
        lambda _r: "repo:foundrymedia@208840895/Foundry-MCP@1503798123",
    )
    assert spec.oidc_subject_source == "github"


# ── lookup_oidc_sub_prefix: parses `gh api`, never raises ────────────────────


def _fake_gh(monkeypatch, *, stdout: str = "", returncode: int = 0, raises=None):
    calls = []

    def run(argv, **kwargs):
        calls.append(argv)
        if raises is not None:
            raise raises
        return subprocess.CompletedProcess(argv, returncode, stdout=stdout, stderr="")

    monkeypatch.setattr(static_iac.subprocess, "run", run)
    return calls


def test_lookup_returns_the_reported_prefix(monkeypatch):
    calls = _fake_gh(monkeypatch, stdout=json.dumps({
        "use_default": True,
        "use_immutable_subject": True,
        "sub_claim_prefix": IMMUTABLE_PREFIX,
    }))
    assert lookup_oidc_sub_prefix(REPO) == IMMUTABLE_PREFIX
    assert calls == [["gh", "api", f"repos/{REPO}/actions/oidc/customization/sub"]]


@pytest.mark.parametrize(
    "kwargs",
    [
        {"raises": FileNotFoundError("gh")},
        {"raises": subprocess.TimeoutExpired("gh", 20)},
        {"returncode": 1, "stdout": '{"message":"Not Found"}'},
        {"stdout": "not json"},
        {"stdout": "[]"},
        {"stdout": json.dumps({"use_default": True})},
        {"stdout": json.dumps({"use_default": True, "sub_claim_prefix": ""})},
        # A custom claim template: the subject is not "<prefix>:ref:...".
        {"stdout": json.dumps({
            "use_default": False,
            "include_claim_keys": ["repo", "context"],
            "sub_claim_prefix": NAME_PREFIX,
        })},
    ],
)
def test_lookup_gives_no_answer_instead_of_raising(monkeypatch, kwargs):
    _fake_gh(monkeypatch, **kwargs)
    assert lookup_oidc_sub_prefix(REPO) is None
