"""MkDocs hook: load our own Mermaid copy (docs/javascripts/vendor/mermaid.min.js)
on pages that contain diagrams.

Why: the copy is patched so hand-drawn boxes get a solid background. Material for
MkDocs uses a Mermaid that is already on the page instead of downloading its own.
Pages without diagrams don't load it, so the homepage stays light.
"""
import hashlib
import os
import posixpath

VENDOR = "javascripts/vendor/mermaid.min.js"


def on_post_page(output, page, config, **kwargs):
    if 'class="mermaid"' not in output:
        return output
    path = os.path.join(config["docs_dir"], VENDOR)
    version = hashlib.md5(open(path, "rb").read()).hexdigest()[:8]
    base = posixpath.relpath("/", "/" + posixpath.dirname(page.url)) if page.url else "."
    tag = f'<script src="{base}/{VENDOR}?v={version}"></script>\n'
    # Load it before Material's own JavaScript bundle
    marker = '<script src="'
    i = output.find(marker, output.find("</header>"))
    return output[:i] + tag + output[i:] if i != -1 else output.replace("</body>", tag + "</body>")
