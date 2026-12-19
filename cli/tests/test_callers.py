"""Thin-caller strategy registry: lambda is a multi-repo (ops repo) strategy.

`lambda` deploys like `static` (push to the default branch, ops `deploy.yml`
orchestrator reusable). The monorepo generators must refuse it instead of
silently treating it as an ECS container service.
"""

from __future__ import annotations

from pathlib import Path

import pytest

from foundry_cli.core.project.manifest import ProjectManifest
from foundry_cli.generators.callers import STRATEGY_REGISTRY, generate_all_callers
from foundry_cli.generators.conventions import reject_lambda_services, resolve_all_profiles
from foundry_cli.generators.pipeline import generate_pipeline_yaml
from foundry_cli.generators.scripts import generate_scripts
from foundry_cli.generators.tfvars import generate_tfvars


def _manifest(strategy: str = "lambda") -> ProjectManifest:
    data = {
        "schemaVersion": "0.7.0",
        "name": "acme-ops",
        "repository": "acme-ops",
        "github": {"organization": "acme"},
        "services": {
            "hooks": {
                "repository": "acme/hooks",
                "path": ".",
                "stack": {"type": "backend", "framework": "node", "language": "typescript"},
                "deploy": {"strategy": strategy},
            }
        },
    }
    return ProjectManifest(path=Path("foundry.json"), data=data)


def test_registry_has_lambda_row() -> None:
    h = STRATEGY_REGISTRY["lambda"]
    assert h.workflow == "deploy.yml"
    assert h.target == "orchestrator"
    assert h.trigger == "push"
    assert h.verify_workflow is None


def test_existing_rows_unchanged() -> None:
    s = STRATEGY_REGISTRY["static"]
    assert (s.workflow, s.target, s.trigger, s.verify_workflow) == (
        "deploy.yml", "orchestrator", "push", None,
    )
    sv = STRATEGY_REGISTRY["service"]
    assert (sv.workflow, sv.target, sv.trigger, sv.verify_workflow) == (
        "deploy.yml", "orchestrator", "release", "service-build.yml",
    )
    d = STRATEGY_REGISTRY["desktop"]
    assert (d.workflow, d.target, d.trigger, d.verify_workflow) == (
        "desktop-release.yml", "matrix", "release", "desktop-build.yml",
    )
    assert d.mandatory_input is True
    assert d.runners_input is True


def test_lambda_service_generates_push_caller() -> None:
    out = generate_all_callers(_manifest())
    assert set(out) == {("acme/hooks", "deploy-hooks.yml")}
    yml = out[("acme/hooks", "deploy-hooks.yml")]
    assert "push:" in yml
    assert "uses: acme/acme-ops/.github/workflows/deploy.yml@main" in yml
    assert "service: hooks" in yml
    assert "workflow_dispatch:" in yml
    # push-triggered, not a versioned release dispatch
    assert "version:" not in yml


def test_monorepo_resolver_refuses_lambda() -> None:
    with pytest.raises(ValueError) as exc:
        resolve_all_profiles(_manifest().data)
    assert "multi-repo" in str(exc.value)
    assert "'hooks'" in str(exc.value)
    assert "'lambda'" in str(exc.value)


def test_reject_helper_ignores_other_strategies() -> None:
    reject_lambda_services(_manifest("static").data)
    reject_lambda_services({"services": "not-a-dict"})


def test_monorepo_generators_refuse_lambda(tmp_path: Path) -> None:
    m = _manifest()
    with pytest.raises(ValueError, match="multi-repo"):
        generate_pipeline_yaml(m)
    with pytest.raises(ValueError, match="multi-repo"):
        generate_tfvars(m, "prod", resolve_aws=False)
    with pytest.raises(ValueError, match="multi-repo"):
        generate_scripts(m, tmp_path / "scripts")
    assert not (tmp_path / "scripts").exists()
