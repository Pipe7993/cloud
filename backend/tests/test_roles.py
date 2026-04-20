import pytest
from app.utils.roles import validate_role, ALLOWED_ROLES


def test_validate_role_accepts_allowed():
    for r in ALLOWED_ROLES:
        assert validate_role(r) == r


def test_validate_role_default_on_none():
    assert validate_role(None) == 'usuario'


def test_validate_role_rejects_wrong():
    with pytest.raises(Exception):
        validate_role('invalid_role')
