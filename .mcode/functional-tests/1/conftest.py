import json, os, pytest, requests

LOG = os.environ.get("FT_HTTP_LOG")
_orig = requests.sessions.Session.request
_current = {"name": None}

def _wrapped(self, method, url, **kw):
    r = _orig(self, method, url, **kw)
    if LOG:
        with open(LOG, "a") as f:
            f.write(json.dumps({"test": _current["name"], "method": method.upper(), "url": url,
                                "body": kw.get("json"), "status": r.status_code, "output": r.text}) + "\n")
    return r

requests.sessions.Session.request = _wrapped

@pytest.fixture(autouse=True)
def _track(request):
    _current["name"] = request.node.name
    yield
