import os, requests, pytest
BASE = f"http://localhost:{os.environ.get('BACKEND_PORT','8000')}"
T = 10

def clear_all():
    for t in requests.get(f"{BASE}/api/todos", timeout=T).json():
        requests.delete(f"{BASE}/api/todos/{t['id']}", timeout=T)

def mk(title, done=False):
    r = requests.post(f"{BASE}/api/todos", json={"title": title}, timeout=T)
    assert r.status_code in (200, 201), r.text
    t = r.json()
    if done:
        r = requests.post(f"{BASE}/api/todos/{t['id']}/toggle", timeout=T)
        assert r.status_code == 200 and r.json()["completed"] is True
    return t["id"]

@pytest.fixture(autouse=True)
def clean():
    clear_all()
    yield
    clear_all()

def test_none_completed():
    a = mk("a"); b = mk("b")
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json() == {"deleted": 0}
    assert {t["id"] for t in requests.get(f"{BASE}/api/todos", timeout=T).json()} == {a, b}

def test_empty_db():
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json() == {"deleted": 0}

def test_some_completed():
    a = mk("a"); b = mk("b", True); c = mk("c", True); d = mk("d")
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json() == {"deleted": 2}
    left = requests.get(f"{BASE}/api/todos", timeout=T).json()
    assert {t["id"] for t in left} == {a, d}
    assert all(not t["completed"] for t in left)
    assert requests.get(f"{BASE}/api/todos/{b}", timeout=T).status_code == 404

def test_all_completed():
    mk("a", True); mk("b", True); mk("c", True)
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code == 200 and r.json() == {"deleted": 3}
    assert requests.get(f"{BASE}/api/todos", timeout=T).json() == []

def test_idempotent_second_call():
    mk("a", True)
    assert requests.delete(f"{BASE}/api/todos/completed", timeout=T).json() == {"deleted": 1}
    assert requests.delete(f"{BASE}/api/todos/completed", timeout=T).json() == {"deleted": 0}

def test_not_shadowed_by_id_route():
    r = requests.delete(f"{BASE}/api/todos/completed", timeout=T)
    assert r.status_code != 422 and r.status_code == 200

def test_delete_by_id_still_works():
    a = mk("a"); b = mk("b")
    r = requests.delete(f"{BASE}/api/todos/{a}", timeout=T)
    assert r.status_code == 200
    assert [t["id"] for t in requests.get(f"{BASE}/api/todos", timeout=T).json()] == [b]

def test_delete_by_id_missing_404():
    r = requests.delete(f"{BASE}/api/todos/99999999", timeout=T)
    assert r.status_code == 404

def test_get_todos_unchanged():
    a = mk("hello", True)
    r = requests.get(f"{BASE}/api/todos", timeout=T)
    assert r.status_code == 200
    todos = r.json()
    assert len(todos) == 1 and todos[0]["id"] == a and todos[0]["title"] == "hello" and todos[0]["completed"] is True
    assert requests.get(f"{BASE}/api/todos/{a}", timeout=T).status_code == 200
