"""\
Theme Utilities
===============

Author: Akshay Mestry <xa@mes3.dev>
Created on: 21 February 2025
Last updated on: 03 December 2026

The shared helpers of Kaamiki.
"""

from kaamiki.extensions.utils import checks
from kaamiki.extensions.utils import writer
from kaamiki.extensions.utils.aliases import spell
from kaamiki.extensions.utils.build import build_finished
from kaamiki.extensions.utils.content import content_rules
from kaamiki.extensions.utils.context import confdir
from kaamiki.extensions.utils.context import ensure_articles
from kaamiki.extensions.utils.dates import dated
from kaamiki.extensions.utils.dates import day
from kaamiki.extensions.utils.directives import BEM
from kaamiki.extensions.utils.directives import KaamikiDirective
from kaamiki.extensions.utils.directives import Option
from kaamiki.extensions.utils.directives import document
from kaamiki.extensions.utils.directives import fields
from kaamiki.extensions.utils.directives import hollow
from kaamiki.extensions.utils.directives import html
from kaamiki.extensions.utils.directives import listed
from kaamiki.extensions.utils.directives import paragraph
from kaamiki.extensions.utils.directives import parse
from kaamiki.extensions.utils.directives import phrase
from kaamiki.extensions.utils.directives import shipped
from kaamiki.extensions.utils.directives import through
from kaamiki.extensions.utils.directives import trail
from kaamiki.extensions.utils.directives import unlinked
from kaamiki.extensions.utils.directives import worded
from kaamiki.extensions.utils.doctree import annotated
from kaamiki.extensions.utils.doctree import caption_icon
from kaamiki.extensions.utils.doctree import findall
from kaamiki.extensions.utils.doctree import glyph
from kaamiki.extensions.utils.hooks import on
from kaamiki.extensions.utils.links import hostnames
from kaamiki.extensions.utils.links import opens_new_tab
from kaamiki.extensions.utils.links import relative_to_page
from kaamiki.extensions.utils.links import youtube_id
from kaamiki.extensions.utils.links import youtube_still
from kaamiki.extensions.utils.reading import reading_time
from kaamiki.extensions.utils.settings import CONF
from kaamiki.extensions.utils.settings import Kaamiki
from kaamiki.extensions.utils.settings import pair
from kaamiki.extensions.utils.settings import register
from kaamiki.extensions.utils.settings import stored
from kaamiki.extensions.utils.settings import values
from kaamiki.extensions.utils.social import social_metadata
from kaamiki.extensions.utils.templates import TEMPLATES
from kaamiki.extensions.utils.templates import parts

__all__: list[str] = [
    "BEM",
    "CONF",
    "TEMPLATES",
    "Kaamiki",
    "KaamikiDirective",
    "Option",
    "annotated",
    "build_finished",
    "caption_icon",
    "checks",
    "confdir",
    "content_rules",
    "dated",
    "day",
    "document",
    "ensure_articles",
    "fields",
    "findall",
    "glyph",
    "hollow",
    "hostnames",
    "html",
    "listed",
    "on",
    "opens_new_tab",
    "pair",
    "paragraph",
    "parse",
    "parts",
    "phrase",
    "reading_time",
    "register",
    "relative_to_page",
    "shipped",
    "social_metadata",
    "spell",
    "stored",
    "through",
    "trail",
    "unlinked",
    "values",
    "worded",
    "writer",
    "youtube_id",
    "youtube_still",
]
