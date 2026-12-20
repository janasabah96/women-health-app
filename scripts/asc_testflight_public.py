#!/usr/bin/env python3
"""Open a public TestFlight link so anyone with the link can install the iPhone app.

Runs on Codemagic with the "appstore" key group. Nothing secret is printed.
Env: APP_ID, BUILD_NO (optional: newest valid build when empty).
Steps: show App Store review status, make sure the beta review contact and
beta description exist, make/find the external group «Public» with a public
link, add the build, send it to Beta App Review, print the link.
"""
import json, os, sys, time, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
APP_ID = os.environ.get("APP_ID", "6844309569")
BUILD_NO = os.environ.get("BUILD_NO", "").strip().replace("latest", "")
DESC_AR = "Girly Care: رفيقتكِ بالدورة والحمل وبعد الولادة."
DESC_EN = "Girly Care: your companion for your cycle, pregnancy and after birth."
WHATS_NEW = "Pregnancy and breastfeeding answers in Ask me, optional email backup, a free trial week."


def token():
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def call(method, path, body=None, ok_fail=False):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        msg = e.read().decode()[:800]
        print(f"! {method} {path.split('?')[0]} -> {e.code} {msg}")
        if ok_fail:
            return None
        sys.exit(1)


# 1) App Store review status
for v in call("GET", f"/v1/apps/{APP_ID}/appStoreVersions?limit=5")["data"]:
    a = v["attributes"]
    print("APP STORE:", a.get("versionString"), a.get("appStoreState") or a.get("appVersionState"))

# 2) the build
q = f"/v1/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=20&filter[expired]=false"
builds = [b for b in call("GET", q)["data"] if b["attributes"].get("processingState") == "VALID"]
if BUILD_NO:
    builds = [b for b in builds if b["attributes"]["version"] == BUILD_NO]
if not builds:
    print("! no valid build", BUILD_NO); sys.exit(1)
build = builds[0]
print("BUILD:", build["attributes"]["version"], build["id"])

# 3) beta review contact: copy it from the App Store review details when missing
brd = call("GET", f"/v1/apps/{APP_ID}/betaAppReviewDetail")["data"]
if not (brd["attributes"].get("contactEmail") and brd["attributes"].get("contactPhone")):
    src = {}
    for v in call("GET", f"/v1/apps/{APP_ID}/appStoreVersions?limit=5")["data"]:
        d = call("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail", ok_fail=True)
        if d and d.get("data"):
            src = d["data"]["attributes"]; break
    attrs = {k: src.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail") if src.get(k)}
    attrs["demoAccountRequired"] = False
    call("PATCH", f"/v1/betaAppReviewDetails/{brd['id']}", {"data": {"type": "betaAppReviewDetails", "id": brd["id"], "attributes": attrs}})
    print("beta review contact set:", sorted(attrs))
contact = call("GET", f"/v1/apps/{APP_ID}/betaAppReviewDetail")["data"]["attributes"].get("contactEmail")

# 4) beta description + feedback email
locs = call("GET", f"/v1/apps/{APP_ID}/betaAppLocalizations")["data"]
have = {l["attributes"]["locale"]: l for l in locs}
for loc, desc in (("en-US", DESC_EN), ("ar-SA", DESC_AR)):
    attrs = {"description": desc}
    if contact:
        attrs["feedbackEmail"] = contact
    if loc in have:
        if not have[loc]["attributes"].get("description"):
            call("PATCH", f"/v1/betaAppLocalizations/{have[loc]['id']}", {"data": {"type": "betaAppLocalizations", "id": have[loc]["id"], "attributes": attrs}}, ok_fail=True)
    else:
        attrs["locale"] = loc
        call("POST", "/v1/betaAppLocalizations", {"data": {"type": "betaAppLocalizations", "attributes": attrs,
             "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}}, ok_fail=True)

# 5) what to test
bl = call("GET", f"/v1/builds/{build['id']}/betaBuildLocalizations")["data"]
if not bl:
    call("POST", "/v1/betaBuildLocalizations", {"data": {"type": "betaBuildLocalizations", "attributes": {"locale": "en-US", "whatsNew": WHATS_NEW},
         "relationships": {"build": {"data": {"type": "builds", "id": build["id"]}}}}}, ok_fail=True)

# 6) the public group
groups = call("GET", f"/v1/apps/{APP_ID}/betaGroups?limit=50")["data"]
g = next((x for x in groups if x["attributes"]["name"] == "Public"), None)
if not g:
    g = call("POST", "/v1/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Public", "publicLinkEnabled": True, "publicLinkLimitEnabled": False},
             "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
elif not g["attributes"].get("publicLinkEnabled"):
    g = call("PATCH", f"/v1/betaGroups/{g['id']}", {"data": {"type": "betaGroups", "id": g["id"], "attributes": {"publicLinkEnabled": True, "publicLinkLimitEnabled": False}}})["data"]
call("POST", f"/v1/betaGroups/{g['id']}/relationships/builds", {"data": [{"type": "builds", "id": build["id"]}]}, ok_fail=True)

# 7) Beta App Review
r = call("POST", "/v1/betaAppReviewSubmissions", {"data": {"type": "betaAppReviewSubmissions",
         "relationships": {"build": {"data": {"type": "builds", "id": build["id"]}}}}}, ok_fail=True)
st = call("GET", f"/v1/builds/{build['id']}/betaAppReviewSubmission", ok_fail=True)
print("BETA REVIEW:", (st or {}).get("data", {}) and st["data"]["attributes"].get("betaReviewState"))
g = call("GET", f"/v1/betaGroups/{g['id']}")["data"]["attributes"]
print("PUBLIC LINK:", g.get("publicLink"), "enabled:", g.get("publicLinkEnabled"))
