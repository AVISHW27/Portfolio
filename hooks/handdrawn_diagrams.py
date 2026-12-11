"""MkDocs hook: make every Mermaid diagram look hand-drawn (Excalidraw style).

You never need to edit this file. Write normal ```mermaid blocks in any page;
this hook adds the hand-drawn settings automatically before the page is built.
To keep one diagram in the normal (straight-line) style, start that block with
its own front matter, for example:

    ```mermaid
    ---
    config:
      look: classic
    ---
    flowchart LR
      A --> B
    ```
"""
import re

HANDDRAWN = (
    "---\n"
    "config:\n"
    "  look: handDrawn\n"
    "  handDrawnSeed: 7\n"
    "  theme: base\n"
    "  themeVariables:\n"
    "    fontFamily: Kalam, Comic Sans MS, cursive\n"
    "    fontSize: 16px\n"
    "    primaryColor: '#ffe4dc'\n"
    "    primaryBorderColor: '#f26b4f'\n"
    "    primaryTextColor: '#1d2330'\n"
    "    secondaryColor: '#dbeafe'\n"
    "    secondaryBorderColor: '#3b82f6'\n"
    "    tertiaryColor: '#dcfce7'\n"
    "    tertiaryBorderColor: '#22c55e'\n"
    "    lineColor: '#94a3b8'\n"
    "    edgeLabelBackground: '#2a3243'\n"
    "    clusterBkg: '#2a3243'\n"
    "    clusterBorder: '#94a3b8'\n"
    "    titleColor: '#cbd5e1'\n"
    "---\n"
)

# Matches the opening fence of a mermaid block (any indentation, 3+ backticks)
FENCE = re.compile(r"^(?P<indent>[ \t]*)(?P<fence>`{3,})mermaid[ \t]*\n(?!(?P=indent)---)", re.M)


def on_page_markdown(markdown, **kwargs):
    def add_config(match):
        indent = match.group("indent")
        block = "".join(indent + line + "\n" for line in HANDDRAWN.splitlines())
        return f"{indent}{match.group('fence')}mermaid\n{block}"

    return FENCE.sub(add_config, markdown)
