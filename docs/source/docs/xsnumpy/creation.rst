.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/xsnumpy/ndarray, /docs/xsnumpy/math
:km-page-title: Creating xsNumPy arrays
:km-page-description: Every way to make an xsNumPy array: from data, filled
    with a value, as a matrix or as a range.
:km-page-type: article
:km-header-subheader: From data, from a value, from a range
:km-feedback-title: Is a creation routine missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _xsnumpy-creation:

===============================================================================
:fa-icon:duotone:`wand-magic-sparkles` Creating arrays
===============================================================================

.. rst-class:: km-text-lead

    From data, from a value, from a range.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


Every function on this page returns a new :doc:`ndarray <ndarray>`. The ones
that take a shape take each dimension as its own number, so it's
``zeros(2, 3)`` here where NumPy writes ``zeros((2, 3))``. Most of them also
take two keywords:

.. list-table::
    :header-rows: 1
    :widths: 24 76

    * - Keyword
      - What it does
    * - ``dtype``
      - The type of each element. See :doc:`utils`. Most functions default
        to :py:data:`xsnumpy.float64`.
    * - ``order``
      - The memory layout. Only ``None``, row-major, is supported.

.. note::

    A tuple for the shape, as in ``zeros((2, 3))``, raises a ``TypeError``.

    An integer type such as ``int64`` works for a 1-D array, but from 2-D up
    :py:func:`~xsnumpy.empty`, :py:func:`~xsnumpy.zeros`,
    :py:func:`~xsnumpy.ones`, :py:func:`~xsnumpy.full` and
    :py:func:`~xsnumpy.eye` raise a ``TypeError`` for now, because they write
    ``0.0`` into an integer buffer. ``bool`` and the float types work at any
    size.

.. py:currentmodule:: xsnumpy

.. _xsnumpy-creation-from-data:

-------------------------------------------------------------------------------
From data.
-------------------------------------------------------------------------------

.. py:function:: array(object, dtype=None, *, order=None)

    Make an array from a number or from nested lists or tuples.

    :param object: A number, or lists nested to the same depth everywhere.
    :param dtype: The type of each element, defaults to ``None``, which
        picks ``int64`` for whole numbers and ``float64`` for anything with
        a decimal point.
    :param order: Must be ``None``.
    :returns: A new array with a copy of ``object``.
    :raises ValueError: If the lists aren't nested evenly.

    .. code-block:: python

        >>> import xsnumpy as np
        >>> np.array([[1, 2], [3, 4]])
        array([[1, 2],
               [3, 4]])
        >>> np.array([1, 2], dtype=np.float32)
        array([1. , 2. ], dtype=float32)
        >>> np.array([[1, 2], [3]])
        Traceback (most recent call last):
          ...
        ValueError: Input data is not uniformly nested

    .. note::

        ``True`` and ``False`` are stored as ``1`` and ``0`` unless you ask
        for ``dtype=np.bool``.

.. _xsnumpy-creation-filled-with-a-value:

-------------------------------------------------------------------------------
Filled with a value.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> np.zeros(2, 3)
    array([[0. , 0. , 0. ],
           [0. , 0. , 0. ]])
    >>> np.ones(2)
    array([1. , 1. ])
    >>> np.full(2, 2, fill_value=7)
    array([[7. , 7. ],
           [7. , 7. ]])

.. py:function:: empty(*shape, dtype=None, order=None)

    Make an array of the given shape without setting its values.

    :param shape: The size of each dimension.
    :returns: A new array. Its memory comes from ``ctypes``, which always
        starts at zero, so it's full of zeros.

.. py:function:: zeros(*shape, dtype=None, order=None)

    Make an array of the given shape filled with zeros.

    :param shape: The size of each dimension.

.. py:function:: ones(*shape, dtype=None, order=None)

    Make an array of the given shape filled with ones.

    :param shape: The size of each dimension.

.. py:function:: full(*shape, fill_value, dtype=None, order=None)

    Make an array of the given shape filled with ``fill_value``.

    :param shape: The size of each dimension.
    :param fill_value: The value for every element. It's keyword-only.

.. py:function:: zeros_like(a, dtype=None, order=None, shape=None)

    Make an array of zeros with the shape and type of ``a``.

    :param a: The array to copy the shape and type from.
    :param dtype: A type to use in place of ``a``'s, defaults to ``None``.
    :param shape: A shape to use in place of ``a``'s, defaults to ``None``.

.. py:function:: ones_like(a, dtype=None, order=None, shape=None)

    Make an array of ones with the shape and type of ``a``.

    :param a: The array to copy the shape and type from.
    :param dtype: A type to use in place of ``a``'s, defaults to ``None``.
    :param shape: A shape to use in place of ``a``'s, defaults to ``None``.

.. _xsnumpy-creation-matrices:

-------------------------------------------------------------------------------
Matrices.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> np.eye(3)
    array([[1. , 0. , 0. ],
           [0. , 1. , 0. ],
           [0. , 0. , 1. ]])
    >>> np.eye(2, 3, k=1)
    array([[0. , 1. , 0. ],
           [0. , 0. , 1. ]])

.. py:function:: eye(N, M=None, k=0, dtype=None, order=None)

    Make a matrix with ones on one diagonal and zeros everywhere else.

    :param N: The number of rows.
    :param M: The number of columns, defaults to ``None``, which means
        ``N``.
    :param k: Which diagonal. 0 is the main one, a positive number moves it
        up and a negative one moves it down.

.. py:function:: identity(n)

    Make an ``n`` by ``n`` matrix with ones on the main diagonal, the same as
    ``eye(n)``.

    :param n: The number of rows and columns.

    .. note::

        It's a ``lambda``, so ``xsnumpy.__all__`` lists it as ``<lambda>``,
        and ``from xsnumpy import *`` doesn't bring it in. Use
        ``np.identity``.

.. py:function:: tri(N, M=None, k=0, dtype=None, order=None)

    Make a matrix with ones on and below a diagonal, and zeros above it.

    :param N: The number of rows.
    :param M: The number of columns, defaults to ``None``, which means
        ``N``.
    :param k: Which diagonal to fill up to, defaults to 0.

    .. note::

        This fills only the diagonal for now, the same as :py:func:`eye`,
        not everything below it.

.. py:function:: diag(v, k=0)

    Read a diagonal out of a matrix, or make a matrix from a diagonal.

    :param v: A 2-D array to read from, or a 1-D array to put on the
        diagonal.
    :param k: Which diagonal, defaults to 0.
    :raises ValueError: If ``v`` isn't 1-D or 2-D.

    .. code-block:: python

        >>> np.diag(np.array([[1, 2], [3, 4]]))
        array([1, 4])
        >>> np.diag(np.array([1., 2., 3.]))
        array([[1. , 0. , 0. ],
               [0. , 2. , 0. ],
               [0. , 0. , 3. ]])

    .. note::

        Making a matrix from a 1-D array only works with ``k=0`` for now.
        Any other ``k`` raises an ``IndexError``, because the matrix it makes
        is too small. An integer 1-D array also hits the integer limit in
        the note at the top of this page.

.. _xsnumpy-creation-as-a-range:

-------------------------------------------------------------------------------
As a range.
-------------------------------------------------------------------------------

.. py:function:: arange(*args, dtype=None)

    Make a 1-D array of evenly spaced values, the way Python's ``range``
    does: ``arange(stop)``, ``arange(start, stop)`` or ``arange(start,
    stop, step)``. Unlike ``range``, the step can be a fraction.

    :param args: ``stop``, or ``start`` and ``stop``, or all three.
    :param dtype: Accepted to match NumPy, and ignored for now. The type
        comes from the arguments.

    .. code-block:: python

        >>> np.arange(5)
        array([0, 1, 2, 3, 4])
        >>> np.arange(1, 4)
        array([1, 2, 3])
        >>> np.arange(0, 1, 0.25)
        array([0.  , 0.25,  0.5, 0.75])
