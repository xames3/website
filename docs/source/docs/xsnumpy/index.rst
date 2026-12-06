.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-page-title: xsNumPy
:km-page-description: A small NumPy written in pure Python, with an ndarray,
    creation routines, element-wise maths and random numbers.
:km-page-type: article
:km-header-subheader: NumPy, rebuilt in pure Python.
:km-feedback-title: I'd love to hear your feedback.
:km-feedback-description: Let me know what you think of xsNumPy.
:km-feedback-button: Share feedback
:km-feedback-icon: fa-message-exclamation
:km-feedback-split:

.. _xsnumpy-docs:

===============================================================================
:fa-icon:duotone:`cubes-stacked` xsNumPy
===============================================================================

.. rst-class:: km-text-lead

    NumPy's arrays, written again in pure Python so you can read every line.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


xsNumPy is a small NumPy in pure Python. Its :py:class:`~xsnumpy.ndarray` keeps
its numbers in one flat ``ctypes`` buffer and walks it with a shape and
strides, the way NumPy does, and on top of that are the functions you reach
for first: ``array``, ``zeros``, ``arange``, ``eye``, ``dot`` and a random
generator. It doesn't need anything outside the standard library. It's slow,
and that's fine: it's there so you can see how an array works.

.. repository:: xames3/xsnumpy

    Re-implementing NumPy features in Python.

.. _xsnumpy-a-taste-of-it:

-------------------------------------------------------------------------------
A taste of it.
-------------------------------------------------------------------------------

If you've written NumPy, you've written xsNumPy. Import it as ``np`` and the
rest reads the same:

.. columns:: 2
    :gap: medium
    :valign: top

    .. column::

        .. tabs::

            .. tab:: pip

                ``pip install git+https://github.com/xames3/xsnumpy``

            .. tab:: From the source

                ``git clone https://github.com/xames3/xsnumpy`` and then
                ``pip install -e xsnumpy``

    .. column::

        .. accordion:: What do I need?

            Python 3.10 or newer. Nothing else, not even NumPy.

.. code-block:: python

    >>> import xsnumpy as np
    >>> a = np.array([[1, 2], [3, 4]])
    >>> b = np.array([[10, 20], [30, 40]])
    >>> a @ b
    array([[ 70, 100],
           [150, 220]])
    >>> a.sum(axis=0)
    array([4, 6])

.. _xsnumpy-the-reference:

-------------------------------------------------------------------------------
The reference.
-------------------------------------------------------------------------------

The pages below follow NumPy's own reference, so if you know where something
lives in ``numpy``, you'll find it in the same place here.

.. block:: The ndarray
    :size: medium
    :doc: ndarray
    :preheader: :fa-icon:regular:`table-cells` Start here

    ``xsnumpy.ndarray``, its attributes, methods and operators, and
    ``ndindex``.

.. block:: Creating arrays
    :size: medium
    :doc: creation
    :preheader: :fa-icon:regular:`wand-magic-sparkles` Make one

    ``array``, ``zeros``, ``full``, ``eye``, ``diag``, ``arange`` and the rest.

.. block:: Maths
    :size: medium
    :doc: math
    :preheader: :fa-icon:regular:`calculator` Work with it

    ``add``, ``subtract``, ``multiply``, ``divide``, ``power``, ``dot`` and
    ``matmul``.

.. block:: Random sampling
    :size: medium
    :doc: random
    :preheader: :fa-icon:regular:`dice` Roll the dice

    ``default_rng`` and the ``Generator`` it gives you.

.. block:: Types and utilities
    :size: medium
    :doc: utils
    :preheader: :fa-icon:regular:`toolbox` Odds and ends

    ``dtype``, printing, constants and the helpers xsNumPy uses itself.

.. _xsnumpy-why-i-wrote-it:

-------------------------------------------------------------------------------
Why I wrote xsNumPy.
-------------------------------------------------------------------------------

I wanted to know how NumPy works, not just how to use it, so I wrote it
again from the ground up. :doc:`Rebuilding NumPy to understand it
</journal/rebuilding-xsnumpy>` tells that story. xsNumPy owes its design to
the people who built NumPy. It isn't a replacement for NumPy. It's an homage
to it, and a way to explore arrays from the inside.

.. toctree::
    :hidden:
    :maxdepth: 1
    :caption: Reference

    ndarray
    creation
    math
    random
    utils
