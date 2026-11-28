.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 19 October 2026
.. Last updated on: 28 November 2026

:km-page-title: The byline directive
:km-page-description: Show who wrote a page, how long it takes to read, a
    button that copies its link, pictures behind its title and the banner of
    its cards.
:km-page-type: article
:km-header-subheader: Who wrote it, and how long it takes
:km-feedback-title: Is a byline missing something?
:km-feedback-description: Tell me which option you'd want.
:km-feedback-button: Tell me

.. _kaamiki-byline:

===============================================================================
:fa-icon:duotone:`user` byline
===============================================================================

.. rst-class:: km-text-lead

    Who wrote the page, and how long it takes to read.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3
    :shade: purple

The byline under this title is the directive itself. It shows who wrote the
page, a picture, how long the page takes to read, a button that copies the
page's link and, on the right, a link to the page's source, "Show". It shows
where you put it, so put it right under the title and its lead. On a phone only
the author and the reading time stay. The text after ``::`` is the name, read
like any paragraph, so it can hold markup but not a link, since it's the link
to the author's profile:

.. code-block:: rst

    .. byline:: @xames3
        :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
        :target: https://github.com/xames3

A page has one byline, and it goes on the page itself. Inside an accordion, a
tab, a column, a block, a note, a list or a container it stops the build.

.. _kaamiki-byline-fallbacks:

-------------------------------------------------------------------------------
It fills in the rest.
-------------------------------------------------------------------------------

With nothing but a name, the byline uses your ``kaamiki.conf.site.project``
setting for the rest. The picture, the link and the new-tab behaviour all come
from there, and a link to another site opens in a new tab:

.. code-block:: python

    kaamiki.conf.site.project = {
        "author": "Your Name",
        "avatar": "https://example.com/me.png",
        "source": "https://example.com",
    }

.. code-block:: rst

    .. byline:: Your Name

The directive also tells the rest of the page about itself:

- The name becomes the page's author, which is written into the ``author`` tag
  and, for an ``article``, into the link preview. A ``.. Author:`` comment at
  the top of the file wins when it names someone.
- Its banner goes on every card that links to the page.
- The reading time counts the prose on the page, using
  ``kaamiki.conf.site.words_per_minute``, and a set of tabs counts as its
  longest tab. It's never shown as less than one minute.
- The source link goes to the page's plain-text copy that Sphinx puts in
  ``_sources`` while ``html_copy_source`` is on, and ``html_sourcelink_suffix``
  says how it ends. It reads "Show" for an ``.rst`` page, "View as Markdown"
  for an ``.md`` one and "View source" for anything else. With
  ``html_copy_source`` or ``html_show_sourcelink`` off there's no link.

.. _kaamiki-byline-banner:

-------------------------------------------------------------------------------
A banner for its cards.
-------------------------------------------------------------------------------

The byline gives the page a banner, and every card that links to the page
shows it. Without options it's a blue swirl on a dark blue field,
with the first icon of the page's title in the middle. A title without an icon
gets a banner without one.

``:shade:`` picks its colour, ``:swirl:`` its shape and ``:fa-icon:`` its icon.
The title's icon is drawn in ``kaamiki.conf.byline.icon_style``, ``regular``
unless you change it, when the site has a kit. A duotone style, as
``"duotone regular"``, draws it in two layers, the second one faded:

.. code-block:: python

    kaamiki.conf.byline.icon_style = "duotone regular"

Add ``fa-swap-opacity`` to a duotone icon, in ``:fa-icon:`` or in the title's
role, to show its second layer and fade its first.

``:fa-icon:`` is drawn as written, and it's checked as a :doc:`button's
<button>` is, so a site with a kit gets Pro icons and one without gets Free:

.. code-block:: rst

    .. byline:: @xames3
        :shade: orange
        :fa-icon: fa-regular fa-compass

The shades are ``blue``, ``indigo``, ``purple``, ``red``, ``orange``,
``yellow``, ``green``, ``teal`` and ``graphite``. Pages in one part of the site
can share a shade, and any page can pick its own.

There are four swirls, ``1`` to ``4``. Without ``:swirl:``, the name of the
page picks one, so a page keeps its swirl from one build to the next:

.. code-block:: rst

    .. byline:: @xames3
        :shade: teal
        :swirl: 2

``:banner:`` shows a picture of yours in place of the swirl. It's a full
address or a file in your docs, which counts from the page, or from the source
folder when it starts with ``/``. Kaamiki copies the file into the build, and a
file that's missing or outside the source folder stops the build:

.. code-block:: rst

    .. byline:: @xames3
        :banner: /images/cover.png

``:shade:``, ``:swirl:`` or ``:fa-icon:`` with ``:banner:`` stop the build.

.. _kaamiki-byline-languages:

-------------------------------------------------------------------------------
The language it's written in.
-------------------------------------------------------------------------------

The byline names the language the page is written in when you ask with
``:show-language:``. It writes the name from Sphinx's ``language`` in that
language's own words. It's plain text, with no picker and no link to a build in
another language, and ``language`` is English unless you set it:

.. code-block:: python

    language = "fr"

A page can say its own with the page field ``:km-page-language:``, like
``:km-page-language: hi``, which wins over ``language``. :ref:`Page fields
<kaamiki-page-fields-language>` says more.

Without ``:show-language:`` the byline says nothing about it. With it, the
byline leaves the language out when it would make the row wrap, on a narrow
phone or beside a long name, and shows it again once there's room.

.. _kaamiki-byline-backdrops:

-------------------------------------------------------------------------------
Pictures behind the title.
-------------------------------------------------------------------------------

Give ``:backdrop:`` one or more pictures and they show behind the page's title,
the way a home page can. Each one zooms in slowly and fades into the next.
``:interval:`` is how many seconds each stays:

.. code-block:: rst

    .. byline:: @xames3
        :backdrop: https://example.com/one.jpg,
            https://example.com/two.jpg
        :interval: 10

The pictures start in a random order on each visit and show only after the
page has come in. A reader who asked for less motion, or a byline with
``:no-motion:``, gets one still picture. Paths that aren't full addresses
count from the top of your site, so ``_static/cover.png`` is the same picture
from every page.

.. _kaamiki-hide-what-you-dont-need:

-------------------------------------------------------------------------------
Hide what you don't need.
-------------------------------------------------------------------------------

``:hide-reading-time:``, ``:hide-copy-url:`` and ``:hide-source:`` each take a
part away:

.. code-block:: rst

    .. byline:: @xames3
        :hide-reading-time:
        :hide-source:

.. _kaamiki-byline-options:

-------------------------------------------------------------------------------
Every option.
-------------------------------------------------------------------------------

.. accordion:: The full table

    .. list-table::
        :header-rows: 1
        :widths: 24 76

        * - Option
          - What it does
        * - ``:avatar:``
          - The address of the author's picture. Falls back to the ``avatar``
            in your ``kaamiki.conf.site.project`` setting.
        * - ``:target:``
          - Where the name links to, a profile or a ``mailto:`` link. A path
            counts from the top of the site, like ``:avatar:`` and
            ``:backdrop:``. Falls back to ``source`` in
            ``kaamiki.conf.site.project``.
        * - ``:avatar-size:``
          - The picture's width and height in pixels, from 16 to 64. Defaults
            to 20. It needs an avatar, from ``:avatar:`` or
            ``kaamiki.conf.site.project``.
        * - ``:backdrop:``
          - One to eight picture addresses, all different and each a
            ``.jpg``, ``.jpeg``, ``.png``, ``.webp``, ``.avif``, ``.gif`` or
            ``.svg``, separated by commas, that zoom in and fade through
            behind the title.
        * - ``:interval:``
          - How many seconds each backdrop stays, from 2 to 15. Defaults to
            7. It needs two or more backdrops, since one never changes.
        * - ``:banner:``
          - A picture to show on the cards in place of the swirl, a
            ``.jpg``, ``.jpeg``, ``.png``, ``.webp``, ``.avif``, ``.gif`` or
            ``.svg``. It's a full address or a file in your docs, which counts
            from the page, or from the source folder when it starts with
            ``/``.
        * - ``:shade:``
          - The colour of the swirl: ``blue``, ``indigo``, ``purple``,
            ``red``, ``orange``, ``yellow``, ``green``, ``teal`` or
            ``graphite``. Defaults to ``blue``.
        * - ``:swirl:``
          - The shape of the swirl, from ``1`` to ``4``. Defaults to one that
            the name of the page picks, the same in each build.
        * - ``:fa-icon:``
          - The icon in the swirl, written and checked as on a
            :doc:`button <button>`. Defaults to the first icon of the title,
            else none.
        * - ``:align:``
          - Where the byline sits: ``left``, ``center`` or ``right``. Only
            ``left`` puts the author, the reading time, the language (when
            shown) and the copy button in one row, and a phone cuts that row
            to the author and the reading time. Defaults to ``left``.
        * - ``:hide-reading-time:``
          - Hides the reading time, which is shown without it.
        * - ``:hide-copy-url:``
          - Hides the copy-link button, which is shown without it.
        * - ``:hide-source:``
          - Hides the link to the page's source, which is shown without it
            while ``html_copy_source`` and ``html_show_sourcelink`` are on.
        * - ``:show-language:``
          - Shows the page's language, which is hidden without it.
        * - ``:name:``
          - A name to link to, as :ref:`every directive takes it
            <kaamiki-directives-common>`.
        * - ``:class:``
          - Extra classes for the byline.
        * - ``:speed:``
          - How quick its motion is, a step of the site's speed, as
            :ref:`every directive that moves takes it
            <kaamiki-directives-motion>`.
        * - ``:no-motion:``
          - Plays nothing in it, as :ref:`every directive that moves takes it
            <kaamiki-directives-motion>`.
