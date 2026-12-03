import os, requests, pytest

BASE = f"http://localhost:{os.environ.get('BACKEND_PORT', '8000')}"
T = 10

def mk(title, completed=False):
    r = requests.post(f"{BASE}/api/todos", json={"title": title, "description": "ftrun"}, timeout=T)
    assert r.status_code == 200, r.text
    tid = r.json()["id"]
    if completed:
        r2 = requests.post(f"{BASE}/api/todos/{tid}/toggle", timeout=T)
        assert r2.status_code == 200 and r2.json()["completed"] is True
    return tid

@pytest.fixture(autouse=True)
def up():
    assert requests.get(f"{BASE}/api/todos", timeout=T).status_code == 200
    yield

def ids():
    return {t["id"] for t in requests.get(f"{BASE}/api/todos", timeout=T).json()}

def test_create_and_get():
    tid = mk("ftrun_create")
    r = requests.get(f"{BASE}/api/todos/{tid}", timeout=T)
    assert r.status_code == 200
    assert r.json()["title"] == "ftrun_create" and r.json()["completed"] is False
    requests.delete(f"{BASE}/api/todos/{tid}", timeout=T)

def test_update():
    tid = mk("ftrun_upd")
    r = requests.put(f"{BASE}/api/todos/{tid}", json={"title": "ftrun_upd2"}, timeout=T)
    assert r.status_code == 200 and r.json()["title"] == "ftrun_upd2"
    requests.delete(f"{BASE}/api/todos/{tid}", timeout=T)

def test_toggle_twice():
    tid = mk("ftrun_tog")
    a = requests.post(f"{BASE}/api/todos/{tid}/toggle", timeout=T).json()
    b = requests.post(f"{BASE}/api/todos/{tid}/toggle", timeout=T).json()
    assert a["completed"] is True and b["completed"] is False
    requests.delete(f"{BASE}/api/todos/{tid}", timeout=T)

def test_delete_single_and_404():
    tid = mk("ftrun_del")
    r = requests.delete(f"{BASE}/api/todos/{tid}", timeout=T)
    assert r.status_code == 200
    assert requests.get(f"{BASE}/api/todos/{tid}", timeout=T).status_code == 404
    assert requests.delete(f"{BASE}/api/todos/{tid}", timeout=T).status_code == 404

def test_get_not_found():
    assert requests.get(f"{BASE}/api/todos/99999999", timeout=T).status_code == 404

def test_create_missing_title():
    assert requests.post(f"{BASE}/api/todos", json={}, timeout=T).status_code == 422

def test_invalid_id_type():
    assert requests.get(f"{BASE}/api/todos/abc", timeout=T).status_code == 422

def test_clear_completed_happy():
    c1, c2 = mk("ftrun_c1", True), mk("ftrun_c2", True)
    a1 = mk("ftrun_a1")
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200, r.text
    body = r.json()
    assert set(body) >= {"message", "deleted_count"}
    assert isinstance(body["deleted_count"], int) and body["deleted_count"] >= 2
    assert isinstance(body["message"], str)
    remaining = ids()
    assert c1 not in remaining and c2 not in remaining
    assert a1 in remaining
    requests.delete(f"{BASE}/api/todos/{a1}", timeout=T)

def test_clear_completed_exact_count_and_idempotent():
    requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    mk("ftrun_x1", True); mk("ftrun_x2", True); mk("ftrun_x3", True)
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json()["deleted_count"] == 3
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json()["deleted_count"] == 0

def test_clear_completed_none_completed_keeps_active():
    requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    a = mk("ftrun_keep")
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json()["deleted_count"] == 0
    assert a in ids()
    requests.delete(f"{BASE}/api/todos/{a}", timeout=T)

def test_clear_completed_not_shadowed_by_id_route():
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code not in (404, 422), r.text
    assert "deleted_count" in r.json()

def test_clear_completed_after_untoggle():
    requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    t = mk("ftrun_untog", True)
    requests.post(f"{BASE}/api/todos/{t}/toggle", timeout=T)
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.json()["deleted_count"] == 0 and t in ids()
    requests.delete(f"{BASE}/api/todos/{t}", timeout=T)
