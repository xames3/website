.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/xsnumpy/ndarray, /docs/xsnumpy/creation
:km-page-title: xsNumPy types and utilities
:km-page-description: The element types xsNumPy knows, how its arrays print,
    its constants and the helpers xsNumPy uses on itself.
:km-page-type: article
:km-header-subheader: dtype, printing, constants and helpers
:km-feedback-title: Is a utility missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _xsnumpy-utils:

===============================================================================
:fa-icon:duotone:`toolbox` Types and utilities
===============================================================================

.. rst-class:: km-text-lead

    dtype, printing, constants and helpers.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


Everything on this page is on ``xsnumpy`` itself: the element types, the
print setting, a few constants and the small helpers the rest of xsNumPy is
built from.

.. py:currentmodule:: xsnumpy

.. _xsnumpy-utils-element-types:

-------------------------------------------------------------------------------
Element types.
-------------------------------------------------------------------------------

A type says how each element is stored. Under each one is a ``ctypes`` type,
so ``float64`` really is eight bytes of C ``double``:

.. code-block:: python

    >>> import xsnumpy as np
    >>> np.float64
    dtype('float64')
    >>> np.float64.short, np.float64.numpy, np.float64.value
    ('f8', 'float64', 0.0)

.. list-table::
    :header-rows: 1
    :widths: 40 30 30

    * - Type
      - Short code
      - Bytes
    * - :py:data:`bool`
      - ``b1``
      - 1
    * - :py:data:`int8`, :py:data:`uint8`
      - ``i1``, ``u1``
      - 1
    * - :py:data:`int16`, :py:data:`uint16`
      - ``i2``, ``u2``
      - 2
    * - :py:data:`int32`, :py:data:`uint32`
      - ``i4``, ``u4``
      - 4
    * - :py:data:`int64`, :py:data:`uint64`
      - ``i8``, ``u8``
      - 8
    * - :py:data:`float32`
      - ``f4``
      - 4
    * - :py:data:`float64`
      - ``f8``
      - 8

Whole numbers become ``int64`` and anything with a decimal point becomes
``float64``, as in NumPy.

.. py:class:: dtype(short, numpy, ctypes, value)

    The type of the objects above, a named tuple. There's no ``xsnumpy.dtype``
    name to make more with, and you don't need to.

    .. py:attribute:: short
        :type: str

        A short code whose last character is the size in bytes, such as
        ``"f8"``.

    .. py:attribute:: numpy
        :type: str

        The name NumPy uses, such as ``"float64"``. ``str()`` of a type
        gives this.

    .. py:attribute:: ctypes

        The ``ctypes`` type underneath.

    .. py:attribute:: value

        The value a new element starts with, ``0``, ``0.0`` or ``False``.

.. py:data:: bool
             int8
             uint8
             int16
             uint16
             int32
             uint32
             int64
             uint64
             float32
             float64

    The element types, one :py:class:`dtype` each.

.. _xsnumpy-utils-printing:

-------------------------------------------------------------------------------
Printing.
-------------------------------------------------------------------------------

.. py:function:: set_printoptions(precision=None)

    Set how many decimals a float keeps.

    :param precision: The number of decimals, defaults to ``None``, which
        puts it back to 4.

    .. code-block:: python

        >>> np.set_printoptions(precision=2)
        >>> np.array([1.23456789, 2.5])
        array([1.23,  2.5])

    .. note::

        xsNumPy rounds each float when it stores it, not when it prints it,
        so this changes the values in every array you make after it, and not
        the arrays you made before.

.. py:function:: info(object)

    Return the docstring of an xsNumPy function or class, without its
    indentation.

    :param object: The function or class to read about.

    .. code-block:: python

        >>> np.info(np.zeros).splitlines()[0]
        'Create a new ndarray filled with zeros.'

.. _xsnumpy-utils-constants:

-------------------------------------------------------------------------------
Constants.
-------------------------------------------------------------------------------

.. py:data:: pi
             e
             inf
             nan

    The same values as in Python's ``math`` module.

.. py:data:: version
    :type: str

    The version of xsNumPy, as a date: ``"2024.11.18"`` for the one these
    pages describe.

.. _xsnumpy-utils-helpers:

-------------------------------------------------------------------------------
Helpers.
-------------------------------------------------------------------------------

xsNumPy is built from these, and they're on ``xsnumpy`` so you can try them on
their own. They're the parts of an array you don't usually see.

.. code-block:: python

    >>> np.calc_shape_from_obj([[1, 2, 3], [4, 5, 6]])
    (2, 3)
    >>> np.calc_strides((2, 3), 8)
    (24, 8)
    >>> np.broadcast_shape((2, 1), (1, 3))
    (2, 3)

.. py:function:: calc_shape_from_obj(object)

    Work out the shape of nested lists.

    :param object: A number or nested lists.
    :returns: The size of each dimension, as a tuple.

.. py:function:: has_uniform_shape(object)

    Return ``True`` if nested lists are nested to the same depth
    everywhere, so they can make an array.

    :param object: Nested lists.

.. py:function:: calc_size(shape)

    Return how many elements an array of ``shape`` has.

.. py:function:: calc_strides(shape, itemsize)

    Work out the row-major strides, in bytes, for ``shape``.

    :param shape: The size of each dimension.
    :param itemsize: The size of one element in bytes.

.. py:function:: get_step_size(view)

    Return how many elements a view steps over along its last dimension, or
    0 if it can't be walked with one step.

    :param view: An array or a view of one.

.. py:function:: broadcast_shape(input, other)

    Work out the shape two shapes broadcast to, by NumPy's rules.

    :param input: The first shape.
    :param other: The second shape.
    :raises ValueError: If the shapes can't broadcast together.

.. py:function:: normal_exp(value)

    Return ``e`` to the power ``value``.

.. py:function:: safe_exp(value)

    Return ``e`` to the power ``-value``.

.. py:function:: safe_max(arg1, arg2=0.0)

    Return the larger of the two, so ``safe_max(x)`` is ``max(x, 0)``.

.. py:function:: safe_round(number, ndigits=4)

    Round ``number`` to ``ndigits`` decimals. It's what xsNumPy rounds every
    stored float with.

.. py:function:: safe_range(args)

    Turn a list of ``range`` arguments into a ``range``: an empty list gives
    ``range(0)`` and ``[n]`` gives ``range(n)``.

    :param args: A list of ``range`` arguments.

    .. note::

        Only empty and one-item lists work for now. ``[1, 4]`` raises a
        ``TypeError``.

.. py:decorator:: set_module(module)

    Set ``__module__`` on a function or a class, so it says it comes from
    ``module``. This is why :py:class:`ndarray` says it's from ``xsnumpy``.

.. py:decorator:: array_function_dispatch

    Put a function or class on ``xsnumpy`` itself and add it to
    ``__all__``. Every public name on these pages goes through it.

.. py:module:: xsnumpy.typing

.. py:data:: DTypeLike

    The type hint for anything a ``dtype`` argument takes.
