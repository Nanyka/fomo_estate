"""Typeset the Markdown guides as PDF (Markdown -> LaTeX -> tectonic).

Usage:  python3 docs/theory/code/md_to_pdf.py            # both guides
        python3 docs/theory/code/md_to_pdf.py FILE.md ...

Needs: mistune (3.x) and tectonic. Output is written next to the .md file.
"""
import os
import re
import subprocess
import sys
import tempfile

import mistune

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.dirname(HERE)

PREAMBLE = r"""\documentclass[11pt,a4paper]{article}
\usepackage[a4paper,margin=2.3cm]{geometry}
\usepackage{fontspec}
\setmonofont{Menlo}[Scale=0.82]
\usepackage{amsmath,amssymb}
\usepackage{graphicx}
\usepackage{longtable,booktabs,array}
\usepackage{enumitem}
\usepackage{fancyvrb}
\usepackage{xcolor}
\usepackage[most]{tcolorbox}
\usepackage{titlesec}
\usepackage{fancyhdr}
\usepackage{microtype}
\usepackage[colorlinks=true,linkcolor=blue!45!black,urlcolor=blue!45!black]{hyperref}
\graphicspath{{%(docs)s/}}
\definecolor{boxback}{HTML}{F3F6FA}
\definecolor{boxrule}{HTML}{4A6FA5}
\definecolor{headcol}{HTML}{1F3A5F}
\newtcolorbox{plainbox}{enhanced,breakable,parbox=false,colback=boxback,colframe=boxback,
  borderline west={2.5pt}{0pt}{boxrule},boxrule=0pt,arc=0pt,
  left=9pt,right=7pt,top=5pt,bottom=5pt,before skip=8pt,after skip=8pt}
\titleformat{\section}{\Large\bfseries\color{headcol}}{}{0pt}{}[\vspace{2pt}{\color{boxrule}\titlerule[0.8pt]}]
\titleformat{\subsection}{\large\bfseries\color{headcol}}{}{0pt}{}
\titleformat{\subsubsection}{\normalsize\bfseries\itshape}{}{0pt}{}
\titlespacing*{\section}{0pt}{20pt}{8pt}
\titlespacing*{\subsection}{0pt}{14pt}{5pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{6pt plus 2pt}
\setlist{itemsep=2pt,topsep=3pt,parsep=2pt}
\renewcommand{\arraystretch}{1.25}
\setlength{\LTpre}{6pt}\setlength{\LTpost}{6pt}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small\color{gray}%(short)s}
\fancyfoot[C]{\small\thepage}
\renewcommand{\headrulewidth}{0.3pt}
\setcounter{tocdepth}{2}
\setcounter{secnumdepth}{0}
\allowdisplaybreaks
\emergencystretch=2em
\begin{document}
"""

SYMBOLS = {
    "∎": r"\ensuremath{\blacksquare}", "→": r"\ensuremath{\rightarrow}",
    "÷": r"\ensuremath{\div}", "✓": r"\ensuremath{\checkmark}",
    "⟹": r"\ensuremath{\Longrightarrow}", "−": r"\ensuremath{-}",
    "×": r"\ensuremath{\times}", "½": r"\ensuremath{\tfrac12}",
    "†": r"\ensuremath{\dagger}", "·": r"\ensuremath{\cdot}",
}


class Converter:
    def __init__(self, text, toc):
        self.math = []
        self.toc = toc
        self.title = ""
        self.in_box = 0
        self.src = self._protect(text)

    # --- math is taken out before Markdown parsing and put back afterwards
    def _protect(self, text):
        def keep(kind):
            def f(m):
                body = m.group(1)
                body = re.sub(r"\n[ \t]*>[ \t]?", "\n", body)   # block-quote prefixes
                self.math.append((kind, body))
                return "MATHPH%05dZZ" % (len(self.math) - 1)
            return f
        parts = re.split(r"(```.*?```)", text, flags=re.S)
        for i in range(0, len(parts), 2):
            p = re.sub(r"\$\$(.+?)\$\$", keep("display"), parts[i], flags=re.S)
            parts[i] = re.sub(r"\$([^$\n]+?)\$", keep("inline"), p)
        return "".join(parts)

    def _restore(self, tex):
        def f(m):
            kind, body = self.math[int(m.group(1))]
            if kind == "inline":
                return r"\(" + body + r"\)"
            return "\n\\[\n" + body.strip() + "\n\\]\n"
        return re.sub(r"MATHPH(\d{5})ZZ", f, tex)

    @staticmethod
    def esc(t):
        t = t.replace("\\", "\x00")
        t = re.sub(r"([&%#_{}])", r"\\\1", t)
        t = t.replace("~", r"\textasciitilde{}").replace("^", r"\textasciicircum{}")
        t = t.replace("\x00", r"\textbackslash{}")
        t = re.sub(r'"([^"]*)"', r"``\1''", t)
        for k, v in SYMBOLS.items():
            t = t.replace(k, v)
        return t

    # --- inline
    def inline(self, toks):
        out = []
        for t in toks or []:
            ty = t["type"]
            if ty == "text":
                out.append(self.esc(t["raw"]))
            elif ty == "strong":
                out.append(r"\textbf{" + self.inline(t["children"]) + "}")
            elif ty == "emphasis":
                out.append(r"\emph{" + self.inline(t["children"]) + "}")
            elif ty == "codespan":
                c = self.esc(t["raw"])
                c = c.replace("/", r"/\allowbreak{}").replace(r"\_", r"\_\allowbreak{}")
                out.append(r"\texttt{" + c + "}")
            elif ty == "link":
                body = self.inline(t["children"])
                url = t["attrs"]["url"]
                if url.startswith("http"):
                    out.append(r"\href{" + url.replace("%", r"\%").replace("#", r"\#") + "}{" + body + "}")
                else:
                    out.append(body)
            elif ty == "image":
                out.append("\n\\begin{center}\\includegraphics[width=\\linewidth,height=0.42\\textheight,keepaspectratio]{"
                           + t["attrs"]["url"] + "}\\end{center}\n")
            elif ty == "softbreak":
                out.append("\n")
            elif ty == "linebreak":
                out.append("\\\\\n")
            elif "children" in t:
                out.append(self.inline(t["children"]))
            else:
                out.append(self.esc(t.get("raw", "")))
        return "".join(out)

    @staticmethod
    def plain(toks):
        s = ""
        for t in toks or []:
            s += t.get("raw", "") if "children" not in t else Converter.plain(t["children"])
        return s

    def plain_sub(self, toks):
        """Plain text of a cell with each formula replaced by a run of x of similar width."""
        def f(m):
            body = self.math[int(m.group(1))][1]
            body = re.sub(r"\\(text|mathrm)\{([^}]*)\}", lambda q: q.group(2).replace(" ", "x"), body)
            body = re.sub(r"\\[{}]", "x", body)
            body = re.sub(r"\\[dt]?frac", "", body)
            body = re.sub(r"\\[a-zA-Z]+", "x", body)
            return "x" * max(2, int(len(re.sub(r"[{}^_\\\s]", "", body)) * 1.2) + 1)
        return re.sub(r"MATHPH(\d{5})ZZ", f, self.plain(toks))

    # --- blocks
    def blocks(self, toks):
        return "".join(self.block(t) for t in toks)

    def block(self, t):
        ty = t["type"]
        if ty == "blank_line":
            return ""
        if ty == "heading":
            lvl = t["attrs"]["level"]
            body = self.inline(t["children"])
            if lvl == 1:
                self.title = body
                return ""
            cmd = {2: "section", 3: "subsection", 4: "subsubsection"}.get(lvl, "paragraph")
            return "\n\\%s{%s}\n" % (cmd, body)
        if ty in ("paragraph", "block_text"):
            return self.inline(t["children"]) + ("\n\n" if ty == "paragraph" else "\n")
        if ty == "block_quote":
            self.in_box += 1
            body = self.blocks(t["children"])
            self.in_box -= 1
            return "\n\\begin{plainbox}\n" + body.strip() + "\n\\end{plainbox}\n\n"
        if ty == "list":
            a = t.get("attrs", {})
            if a.get("ordered"):
                start = a.get("start")
                opt = "[start=%d]" % start if start not in (None, 1) else ""
                env = "enumerate"
            else:
                opt, env = "", "itemize"
            items = "".join("\\item " + self.blocks(i["children"]).strip() + "\n" for i in t["children"])
            return "\n\\begin{%s}%s\n%s\\end{%s}\n\n" % (env, opt, items, env)
        if ty == "block_code":
            return "\n\\begin{Verbatim}[fontsize=\\small,xleftmargin=6pt]\n" + t["raw"].rstrip("\n") + "\n\\end{Verbatim}\n\n"
        if ty == "thematic_break":
            return ""
        if ty == "table":
            return self.table(t)
        if "children" in t:
            return self.blocks(t["children"])
        return ""

    def table(self, t):
        head = t["children"][0]["children"]
        rows = [r["children"] for r in t["children"][1]["children"]]
        n = len(head)
        size = r"\footnotesize" if n >= 5 else r"\small"
        cap = 112.0 if n >= 5 else 98.0           # characters that fit on one line
        pad = 0.027                                # two column separations, as a share of the line
        nat, floor = [], []
        for j in range(n):
            cells = [head[j]["children"]] + [r[j]["children"] for r in rows if j < len(r)]
            texts = [self.plain_sub(c) for c in cells]
            bold = [1.12] + [1.0] * (len(texts) - 1)      # header is bold
            floor.append(max(max([len(tok) for tok in tx.split()] or [1]) * b for tx, b in zip(texts, bold)))
            nat.append(max(min(max(len(tx) for tx in texts), 60), floor[-1]))
        fmin = [(f + 1.2) / cap + pad for f in floor]
        if sum(fmin) >= 1:
            frac = [x / sum(fmin) for x in fmin]
        else:
            extra = [max(a - b, 0) + 0.5 for a, b in zip(nat, floor)]
            rest = 1 - sum(fmin)
            frac = [m + rest * e / sum(extra) for m, e in zip(fmin, extra)]
        spec = "".join(r">{\raggedright\arraybackslash}p{\dimexpr %.4f\linewidth-2\tabcolsep\relax}" % x for x in frac)
        hd = " & ".join(r"\textbf{" + self.inline(c["children"]) + "}" for c in head) + r" \\"
        body = "\n".join(" & ".join(self.inline(c["children"]) for c in r) + r" \\" for r in rows)
        if self.in_box:
            return ("\n{%s\\begin{tabular}{%s}\\toprule\n%s\n\\midrule\n%s\n\\bottomrule\\end{tabular}}\n\n"
                    % (size, spec, hd, body))
        return ("\n{%s\\begin{longtable}{%s}\\toprule\n%s\n\\midrule\\endhead\n%s\n\\bottomrule\\end{longtable}}\n\n"
                % (size, spec, hd, body.replace(r" \\" + "\n", r" \\ \addlinespace[1pt]" + "\n")))

    def convert(self):
        ast = mistune.create_markdown(renderer="ast", plugins=["table"])(self.src)
        body = self.blocks(ast)
        short = re.sub(r"MATHPH\d{5}ZZ", "", self.title)
        short = short.split(":")[0]
        doc = PREAMBLE % {"docs": DOCS, "short": short}
        doc += "\\begin{center}{\\LARGE\\bfseries\\color{headcol} " + self.title + "\\par}\\end{center}\n\\vspace{6pt}\n"
        if self.toc:
            # the first paragraphs (subtitle lines) come before the table of contents
            i = body.find("\\section{")
            doc += body[:i] + "\n{\\small\\tableofcontents}\n\\clearpage\n" + body[i:]
        else:
            doc += body
        doc += "\n\\end{document}\n"
        return self._restore(doc)


def build(md_path, toc=True):
    md_path = os.path.abspath(md_path)
    name = os.path.splitext(os.path.basename(md_path))[0]
    tex = Converter(open(md_path, encoding="utf-8").read(), toc).convert()
    with tempfile.TemporaryDirectory() as tmp:
        tp = os.path.join(tmp, name + ".tex")
        open(tp, "w", encoding="utf-8").write(tex)
        keep = os.environ.get("KEEP_TEX")
        if keep:
            open(os.path.join(keep, name + ".tex"), "w", encoding="utf-8").write(tex)
        r = subprocess.run(["tectonic", "-o", os.path.dirname(md_path), tp], capture_output=True, text=True)
        log = r.stdout + r.stderr
        if r.returncode:
            print(log[-3000:])
            raise SystemExit("tectonic failed for " + name)
        warn = [l for l in log.splitlines() if "Overfull" in l or "error" in l.lower()]
        big = [l for l in warn if float((re.findall(r"\(([0-9.]+)pt too wide", l) or ["99"])[0]) > 10]
        print(name + ".pdf written;", len(warn), "overfull lines,", len(big), "over 10pt")
        for l in big:
            print("  ", l[:150])


if __name__ == "__main__":
    files = sys.argv[1:]
    if files:
        for f in files:
            build(f)
    else:
        build(os.path.join(DOCS, "fomo_launch_model.md"), toc=True)
        build(os.path.join(DOCS, "fomo_launch_companion.md"), toc=False)
