"""MkDocs hook: add a version number to our own CSS/JS links (style.css?v=1a2b3c4d).

The number changes automatically whenever the file changes, so browsers never mix a
new page with an old cached stylesheet. You never need to edit this file.
"""
import hashlib
import os


def _versioned(path, docs_dir):
    clean = path.split("?")[0]
    file = os.path.join(docs_dir, clean)
    if not os.path.isfile(file):
        return path
    digest = hashlib.md5(open(file, "rb").read()).hexdigest()[:8]
    return f"{clean}?v={digest}"


def on_config(config, **kwargs):
    docs = config["docs_dir"]
    config["extra_css"] = [_versioned(p, docs) for p in config["extra_css"]]
    scripts = []
    for item in config["extra_javascript"]:
        if isinstance(item, str):
            scripts.append(_versioned(item, docs))
        else:                       # entry written with options (path: ..., defer: ...)
            item.path = _versioned(item.path, docs)
            scripts.append(item)
    config["extra_javascript"] = scripts
    return config
