#!/usr/bin/env python3
"""Put a build on the App Store version and send it to App Review.

Runs on Codemagic with the App Store Connect API key from the "appstore"
group (ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8). Nothing secret is printed.

Env: APP_ID, BUILD_NO (e.g. 103), VERSION (e.g. 1.0.4), WHATS_NEW (optional).
"""
import json, os, sys, time, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
APP_ID = os.environ.get("APP_ID", "6844309569")
BUILD_NO = os.environ.get("BUILD_NO", "103")
VERSION = os.environ.get("VERSION", "1.0.4")
WHATS_NEW = os.environ.get("WHATS_NEW", "Bug fixes and improvements.")
EDITABLE = {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED",
            "METADATA_REJECTED", "INVALID_BINARY", "READY_FOR_REVIEW"}
LIVE = {"READY_FOR_SALE", "READY_FOR_DISTRIBUTION", "PROCESSING_FOR_DISTRIBUTION",
        "REPLACED_WITH_NEW_VERSION", "REMOVED_FROM_SALE", "DEVELOPER_REMOVED_FROM_SALE"}


def token():
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100,
                       "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256",
                      headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def call(method, path, body=None, ok_fail=False):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + token(),
                                          "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")
        print(f"!! {method} {path} -> {e.code}: {msg[:1500]}")
        if ok_fail:
            return None
        sys.exit(1)


def versions():
    d = call("GET", f"/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=20")["data"]
    for v in d:
        a = v["attributes"]
        print(f"   version {a['versionString']}: {a.get('appVersionState') or a.get('appStoreState')}")
    return d


def state(v):
    a = v["attributes"]
    return a.get("appVersionState") or a.get("appStoreState")


def submissions():
    d = call("GET", f"/v1/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&limit=20")["data"]
    for s in d:
        print(f"   submission {s['id']}: {s['attributes'].get('state')}")
    return d


print("== Versions on App Store Connect")
vs = versions()
print("== Review submissions")
subs = submissions()

print(f"== Build {BUILD_NO}")
allb = call("GET", f"/v1/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=20&include=preReleaseVersion")
pre = {i["id"]: i["attributes"].get("version") for i in allb.get("included", [])}
for x in allb["data"]:
    pv = (x["relationships"].get("preReleaseVersion", {}).get("data") or {}).get("id")
    print(f"   build {pre.get(pv)} ({x['attributes']['version']}) {x['attributes']['processingState']} {x['attributes'].get('uploadedDate')}")
b = [x for x in allb["data"] if x["attributes"]["version"] == BUILD_NO]
if not b:
    sys.exit(f"build {BUILD_NO} not found")
b = b[0]
print(f"   id {b['id']} processing {b['attributes']['processingState']} "
      f"encryption {b['attributes'].get('usesNonExemptEncryption')}")
if b["attributes"]["processingState"] != "VALID":
    sys.exit("build is not ready yet")
if b["attributes"].get("usesNonExemptEncryption") is None:
    call("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"],
         "attributes": {"usesNonExemptEncryption": False}}})
    print("   export compliance set: no non-exempt encryption")

# A version still waiting for review must be pulled back before it can change.
for s in subs:
    if s["attributes"].get("state") in ("WAITING_FOR_REVIEW", "IN_REVIEW"):
        print(f"== Pulling submission {s['id']} back from review")
        call("PATCH", f"/v1/reviewSubmissions/{s['id']}",
             {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}})
        for _ in range(40):
            time.sleep(15)
            st = call("GET", f"/v1/reviewSubmissions/{s['id']}")["data"]["attributes"].get("state")
            print(f"   submission now {st}")
            if st not in ("CANCELING", "WAITING_FOR_REVIEW", "IN_REVIEW"):
                break
        vs = versions()

target = next((v for v in vs if state(v) in EDITABLE), None)
if target is None:
    blocking = [v for v in vs if state(v) not in LIVE]
    if blocking:
        sys.exit(f"a version can't be changed right now: "
                 f"{[(v['attributes']['versionString'], state(v)) for v in blocking]}")
    print(f"== Making version {VERSION}")
    target = call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions",
                  "attributes": {"platform": "IOS", "versionString": VERSION},
                  "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    for loc in call("GET", f"/v1/appStoreVersions/{target['id']}/appStoreVersionLocalizations")["data"]:
        call("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}",
             {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"],
                       "attributes": {"whatsNew": WHATS_NEW}}})
elif target["attributes"]["versionString"] != VERSION:
    print(f"== Renaming version {target['attributes']['versionString']} -> {VERSION}")
    call("PATCH", f"/v1/appStoreVersions/{target['id']}",
         {"data": {"type": "appStoreVersions", "id": target["id"],
                   "attributes": {"versionString": VERSION}}})

print(f"== Putting build {BUILD_NO} on version {VERSION}")
call("PATCH", f"/v1/appStoreVersions/{target['id']}/relationships/build",
     {"data": {"type": "builds", "id": b["id"]}})

print("== Sending to App Review")
subs = submissions()
open_sub = next((s for s in subs if s["attributes"].get("state") in
                 ("READY_FOR_REVIEW", "UNRESOLVED_ISSUES")), None)
if open_sub is None:
    open_sub = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions",
                    "attributes": {"platform": "IOS"},
                    "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    print(f"   new submission {open_sub['id']}")
items = call("GET", f"/v1/reviewSubmissions/{open_sub['id']}/items?include=appStoreVersion")["data"]
has_item = any((i.get("relationships", {}).get("appStoreVersion", {}).get("data") or {}).get("id")
               == target["id"] for i in items)
if not has_item:
    call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems",
         "relationships": {
             "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": open_sub["id"]}},
             "appStoreVersion": {"data": {"type": "appStoreVersions", "id": target["id"]}}}}},
         ok_fail=True)
def submit(sub_id):
    return call("PATCH", f"/v1/reviewSubmissions/{sub_id}",
                {"data": {"type": "reviewSubmissions", "id": sub_id, "attributes": {"submitted": True}}}, ok_fail=True)


def new_submission():
    sub = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions",
               "attributes": {"platform": "IOS"},
               "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    print(f"   new submission {sub['id']}")
    call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems",
         "relationships": {
             "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub["id"]}},
             "appStoreVersion": {"data": {"type": "appStoreVersions", "id": target["id"]}}}}})
    return sub


if submit(open_sub["id"]) is None:
    # a rejected submission (UNRESOLVED_ISSUES) won't take the version back once its number or build changed:
    # cancel it and send the version in a fresh submission
    print(f"== Cancelling submission {open_sub['id']} and sending a new one")
    call("PATCH", f"/v1/reviewSubmissions/{open_sub['id']}",
         {"data": {"type": "reviewSubmissions", "id": open_sub["id"], "attributes": {"canceled": True}}}, ok_fail=True)
    for _ in range(40):
        time.sleep(15)
        st = call("GET", f"/v1/reviewSubmissions/{open_sub['id']}")["data"]["attributes"].get("state")
        print(f"   old submission now {st}")
        if st not in ("CANCELING", "UNRESOLVED_ISSUES"):
            break
    versions()
    sub = new_submission()
    for _ in range(8):
        if submit(sub["id"]) is not None:
            break
        print("   not ready yet, waiting a minute")
        time.sleep(60)
    else:
        sys.exit("could not submit")

time.sleep(10)
print("== After sending")
versions()
submissions()
print("DONE")
