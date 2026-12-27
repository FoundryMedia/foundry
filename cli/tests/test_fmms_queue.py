"""`foundry fmms queue` create / update / show: the lobby-only rule.

Locks: `rules.lobby` survives update and a --model file, is omitted when false or absent, is sent as
an explicit false only for --no-lobby-only (fid keeps a stored block when the key is missing), and
lobby-only + backfill is refused before the write.
"""
from __future__ import annotations

import json

import pytest
from click.testing import CliRunner

from foundry_cli.commands import fmms
from foundry_cli.core.errors import FoundryError


class FakeApi:
    """Stand-in for `fid.api_request` + `auth.access_token`: records calls, lists one stored queue."""

    def __init__(self):
        self.model = {"displayName": "Duel", "teamCount": 2, "teamSize": 1}
        self.calls: list[tuple[str, str, dict | None]] = []
        self.tokens = 0

    def __call__(self, path, *, method="GET", token=None, body=None):
        self.calls.append((method, path, body))
        if method == "GET":
            return [{"id": "q1", "name": "goo-crew/duel", "gameSlug": "goo-crew", "model": self.model}]
        return {"id": "q1", "name": "goo-crew/duel"}

    def token(self, scope=None):
        self.tokens += 1
        return "tok"

    @property
    def writes(self):
        return [c for c in self.calls if c[0] != "GET"]

    @property
    def rules(self) -> dict:
        return json.loads(self.writes[0][2]["rules"])


@pytest.fixture
def api(monkeypatch):
    fake = FakeApi()
    monkeypatch.setattr(fmms.fid, "api_request", fake)
    monkeypatch.setattr(fmms.auth, "access_token", fake.token)
    monkeypatch.setattr(fmms, "project_game_id", lambda: "")
    return fake


def create(*args):
    return CliRunner().invoke(fmms.queue_create, ["--game", "goo-crew", "--display-name", "Duel", *args])


def update(*args):
    return CliRunner().invoke(fmms.queue_update, ["q1", *args])


def model_file(tmp_path, model):
    path = tmp_path / "model.json"
    path.write_text(json.dumps(model), encoding="utf-8")
    return str(path)


# ------------------------------------------------------------------ body mapping

def test_update_round_trips_a_lobby_only_queue(api):
    api.model["lobby"] = {"only": True}
    result = update("--team-size", "2")
    assert result.exit_code == 0, result.output
    assert api.rules["lobby"] == {"only": True}


@pytest.mark.parametrize("stored", [{}, {"lobby": {"only": False}}])
def test_update_omits_lobby_when_false_or_absent(api, stored):
    api.model.update(stored)
    result = update("--team-size", "2")
    assert result.exit_code == 0, result.output
    assert "lobby" not in api.rules


def test_create_without_the_flag_omits_lobby(api):
    result = create()
    assert result.exit_code == 0, result.output
    assert "lobby" not in api.rules


def test_create_lobby_only_sets_it(api):
    result = create("--lobby-only")
    assert result.exit_code == 0, result.output
    assert api.rules["lobby"] == {"only": True}


def test_update_no_lobby_only_sends_an_explicit_false(api):
    api.model["lobby"] = {"only": True}
    result = update("--no-lobby-only")
    assert result.exit_code == 0, result.output
    assert api.rules["lobby"] == {"only": False}


@pytest.mark.parametrize("run", [create, update])
def test_model_file_lobby_is_preserved(api, tmp_path, run):
    result = run("--model", model_file(tmp_path, {"lobby": {"only": True}}))
    assert result.exit_code == 0, result.output
    assert api.rules["lobby"] == {"only": True}


# ------------------------------------------------------------------ lobby-only vs backfill

@pytest.mark.parametrize("run", [create, update])
def test_lobby_only_with_backfill_flag_fails_before_any_request(api, run):
    result = run("--lobby-only", "--backfill")
    assert isinstance(result.exception, FoundryError)
    assert "backfill" in str(result.exception)
    assert api.calls == [] and api.tokens == 0


@pytest.mark.parametrize("run", [create, update])
def test_lobby_only_with_backfill_in_model_file_fails_before_any_request(api, tmp_path, run):
    result = run("--lobby-only", "--model", model_file(tmp_path, {"fill": {"backfill": True}}))
    assert isinstance(result.exception, FoundryError)
    assert api.calls == [] and api.tokens == 0


def test_lobby_only_on_a_queue_that_backfills_is_not_written(api):
    api.model["fill"] = {"backfill": True}
    result = update("--lobby-only")
    assert isinstance(result.exception, FoundryError)
    assert api.writes == []


def test_backfill_on_a_lobby_only_queue_is_not_written(api):
    api.model["lobby"] = {"only": True}
    result = update("--backfill")
    assert isinstance(result.exception, FoundryError)
    assert api.writes == []


def test_turning_lobby_only_off_allows_backfill(api):
    api.model["lobby"] = {"only": True}
    result = update("--no-lobby-only", "--backfill")
    assert result.exit_code == 0, result.output
    assert api.rules["lobby"] == {"only": False}
    assert api.rules["fill"]["backfill"] is True


# ------------------------------------------------------------------ show

@pytest.mark.parametrize("stored, shown", [({"only": True}, True), ({"only": False}, False), (None, False)])
def test_show_prints_lobby_only_when_true(api, stored, shown):
    api.model["lobby"] = stored
    result = CliRunner().invoke(fmms.queue_show, ["q1"])
    assert result.exit_code == 0, result.output
    assert ("lobby-only" in result.output) is shown
