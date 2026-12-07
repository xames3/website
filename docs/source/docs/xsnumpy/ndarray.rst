.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/xsnumpy/creation, /docs/xsnumpy/math
:km-page-title: xsnumpy.ndarray
:km-page-description: The xsNumPy array, its attributes, methods and operators,
    and the ndindex iterator.
:km-page-type: article
:km-header-subheader: The one class everything else is built on
:km-feedback-title: Is something missing from ndarray?
:km-feedback-description: Tell me what you'd want an array to do.
:km-feedback-button: Tell me

.. _xsnumpy-ndarray:

===============================================================================
:fa-icon:duotone:`table-cells` xsnumpy.ndarray
===============================================================================

.. rst-class:: km-text-lead

    The one class everything else is built on.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


An :py:class:`~xsnumpy.ndarray` is a grid of numbers of one type. The numbers
live in a flat ``ctypes`` buffer, and the shape and strides say how to walk
it, so a transpose or a slice is a new way of reading the same memory, not a
copy. You'll rarely call the class yourself: make one with
:py:func:`xsnumpy.array` or a function on :doc:`creation`.

.. code-block:: python

    >>> import xsnumpy as np
    >>> x = np.array([[1., 2., 3.], [4., 5., 6.]])
    >>> x
    array([[1. , 2. , 3. ],
           [4. , 5. , 6. ]])
    >>> x.shape, x.strides
    ((2, 3), (24, 8))

.. note::

    Every float is rounded to 4 decimals when it's stored, not only when it's
    printed. ``np.array([1.23456789]).tolist()`` gives ``[1.2346]``. See
    :py:func:`xsnumpy.set_printoptions` to change how many.

.. py:currentmodule:: xsnumpy

.. py:class:: ndarray(shape, dtype=float64, buffer=None, offset=0, \
    strides=None, order=None)

    Represent a multi-dimensional array of one type.

    The constructor makes an array of the given shape over a new, zeroed
    buffer, or over ``buffer`` if you pass one. It's the low-level way in:
    :py:func:`xsnumpy.array` is the one you want for data.

    :param shape: The size of each dimension, as a tuple or one integer.
    :param dtype: The type of each element, defaults to
        :py:data:`xsnumpy.float64`.
    :param buffer: Memory to use, such as another array, defaults to
        ``None``.
    :param offset: Where in the buffer the first element is, defaults to 0.
    :param strides: How many bytes to step over to move one place in each
        dimension, defaults to row-major strides for the shape.
    :param order: Must be ``None``, for row-major order.

    .. code-block:: python

        >>> np.ndarray((2,), dtype=np.int64)
        array([0, 0])

.. _xsnumpy-ndarray-ask-it-about-itself:

-------------------------------------------------------------------------------
Ask it about itself.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> x.ndim, x.size
    (2, 6)
    >>> x.dtype
    dtype('float64')
    >>> x.itemsize, x.nbytes
    (8, 48)

.. py:property:: ndarray.shape
    :type: tuple[int, ...]

    The size of each dimension. Setting it reshapes the array in place, as
    long as the number of elements stays the same.

.. py:property:: ndarray.ndim
    :type: int

    The number of dimensions.

.. py:property:: ndarray.size
    :type: int

    The number of elements.

.. py:property:: ndarray.dtype
    :type: xsnumpy.dtype

    The type of each element. See :doc:`utils`.

.. py:property:: ndarray.itemsize
    :type: int

    The size of one element in bytes.

.. py:property:: ndarray.nbytes
    :type: int

    The size of all the elements in bytes.

.. py:property:: ndarray.strides
    :type: tuple[int, ...]

    How many bytes to step over to move one place in each dimension.

.. py:property:: ndarray.data

    The ``ctypes`` buffer that holds the elements.

.. py:property:: ndarray.base

    The array whose memory this one shares, or ``None`` if it owns its
    memory.

.. py:property:: ndarray.flat

    Every element, one at a time, in row-major order.

    .. code-block:: python

        >>> list(x.flat)
        [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]

.. _xsnumpy-ndarray-turn-it-into-python:

-------------------------------------------------------------------------------
Turn it into Python.
-------------------------------------------------------------------------------

.. py:method:: ndarray.tolist()

    Return the elements as nested Python lists in the array's shape.

.. py:method:: ndarray.item(args=None)

    Return one element as a Python number.

    :param args: Which element: a flat position, a tuple with one index for
        each dimension, or ``None`` for an array with one element.
    :raises ValueError: If ``args`` is ``None`` and there's more than one
        element.

    .. code-block:: python

        >>> x.item(0)
        1.0
        >>> x.item((1, 2))
        6.0

.. py:method:: ndarray.__len__()

    Return the size of the first dimension.

.. py:method:: ndarray.__float__()
               ndarray.__int__()

    Convert an array with one element to a Python ``float`` or ``int``.

    :raises TypeError: If there's more than one element.

.. py:method:: ndarray.__str__()

    Return the elements in brackets without the ``array(...)`` around
    them, as ``print()`` shows them.

.. _xsnumpy-ndarray-copy-and-convert:

-------------------------------------------------------------------------------
Copy and convert.
-------------------------------------------------------------------------------

.. py:method:: ndarray.copy()

    Return a copy that shares nothing with this array.

.. py:method:: ndarray.astype(dtype)

    Return a copy with a new type.

    :param dtype: The type to cast to.

    .. code-block:: python

        >>> x.astype(np.int32)
        array([[1, 2, 3],
               [4, 5, 6]], dtype=int32)

.. py:method:: ndarray.view(dtype=None)

    Return a new array over the same memory.

    :param dtype: Must be ``None`` or the array's own type.
    :raises ValueError: If ``dtype`` is a different type. NumPy can read
        the same bytes as another type, and xsNumPy can't yet.

.. py:method:: ndarray.fill(value)

    Write ``value`` into every element, in place.

.. _xsnumpy-ndarray-change-its-shape:

-------------------------------------------------------------------------------
Change its shape.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> x.reshape((3, 2))
    array([[1. , 2. ],
           [3. , 4. ],
           [5. , 6. ]])
    >>> x.T
    array([[1. , 4. ],
           [2. , 5. ],
           [3. , 6. ]])

.. py:method:: ndarray.reshape(shape)

    Return a view of the same memory with a new shape.

    :param shape: The new shape, as a tuple.
    :raises ValueError: If the new shape has a different number of
        elements.

    .. note::

        ``-1`` isn't worked out for you yet. Give every dimension.

.. py:method:: ndarray.transpose(axes=None)

    Return a view with the dimensions in a new order.

    :param axes: The new order of the dimensions, defaults to ``None``,
        which reverses them.

.. py:property:: ndarray.T

    The array with its dimensions reversed, the same as
    :py:meth:`~ndarray.transpose`.

.. py:method:: ndarray.flatten(order=None)

    Return a copy in one dimension.

    :param order: Must be ``None``.
    :raises ValueError: If ``order`` isn't ``None``.

    .. note::

        This only works on an array that owns its memory for now. On a view,
        such as ``x.T``, it raises an ``AttributeError``. Call
        :py:meth:`~ndarray.copy` first.

.. py:method:: ndarray.broadcast_to(size)

    Return a copy stretched to ``size`` by the broadcasting rules.

    :param size: The shape to stretch to.
    :raises ValueError: If the array can't be broadcast to ``size``.

    .. code-block:: python

        >>> np.array([[1., 2.]]).broadcast_to((3, 2))
        array([[1. , 2. ],
               [1. , 2. ],
               [1. , 2. ]])

.. _xsnumpy-ndarray-index-it:

-------------------------------------------------------------------------------
Index it.
-------------------------------------------------------------------------------

Square brackets take integers, slices and tuples of them. One element comes
back as a Python number, and anything bigger as an array that shares the same
memory:

.. code-block:: python

    >>> x[0]
    array([1. , 2. , 3. ])
    >>> x[1, 2]
    6.0
    >>> x[:, 1]
    array([2. , 5. ])
    >>> y = np.zeros(2, 2)
    >>> y[1] = 4
    >>> y
    array([[0. , 0. ],
           [4. , 4. ]])

.. py:method:: ndarray.__getitem__(key)

    Return one element or a view of part of the array.

    :param key: An integer, a slice or a tuple of them.
    :raises IndexError: If an index is out of range.

.. py:method:: ndarray.__setitem__(key, value)

    Write ``value`` into one element or part of the array.

    :param key: An integer, a slice or a tuple of them.
    :param value: A number, a list or an array that fits the part.

.. _xsnumpy-ndarray-do-maths-with-it:

-------------------------------------------------------------------------------
Do maths with it.
-------------------------------------------------------------------------------

The Python operators work element by element, with a number or another array,
and shapes broadcast as they do in NumPy:

.. code-block:: python

    >>> a = np.array([[1, 2], [3, 4]])
    >>> a + np.array([10, 20])
    array([[11, 22],
           [13, 24]])
    >>> a ** 2
    array([[ 1,  4],
           [ 9, 16]])
    >>> a < 3
    array([[ True,  True],
           [False, False]])

.. list-table::
    :header-rows: 1
    :widths: 30 70

    * - Operator
      - What it does
    * - ``a + b``, ``a - b``
      - Add and subtract, also with a number on the left.
    * - ``a * b``
      - Multiply, also with a number on the left.
    * - ``a / b``, ``a // b``
      - Divide, and divide rounding down.
    * - ``a % b``, ``a ** b``
      - The remainder, and the power.
    * - ``a @ b``
      - Matrix multiplication, as :py:func:`xsnumpy.matmul`.
    * - ``<``, ``>``, ``<=``, ``>=``
      - An array of ``True`` and ``False``, one for each element.

.. note::

    A few operators don't do what NumPy does yet:

    - ``a / 2`` on an integer array rounds each result down to an integer.
      NumPy gives floats. Use ``a.astype(np.float64) / 2``.
    - ``1 - a`` gives you ``a - 1``.
    - ``2 / a``, ``2 ** a``, ``-a`` and ``abs(a)`` raise a ``TypeError``.
    - ``a == b`` compares the arrays as objects and gives one ``True`` or
      ``False``.

.. _xsnumpy-ndarray-reduce-it:

-------------------------------------------------------------------------------
Reduce it.
-------------------------------------------------------------------------------

With no ``axis`` these work on every element and give one Python number. With
an ``axis`` they work along that dimension and drop it:

.. code-block:: python

    >>> x.sum()
    21.0
    >>> x.sum(axis=0)
    array([5. , 7. , 9. ])
    >>> x.mean(axis=0)
    array([2.5, 3.5, 4.5])

Each one raises a ``ValueError`` if ``axis`` is out of range.

.. py:method:: ndarray.sum(axis=None)

    Add the elements up.

.. py:method:: ndarray.prod(axis=None)

    Multiply the elements together.

.. py:method:: ndarray.mean(axis=None)

    Return the mean of the elements.

.. py:method:: ndarray.min(axis=None)

    Return the smallest element.

.. py:method:: ndarray.max(axis=None)

    Return the largest element.

.. py:method:: ndarray.all(axis=None)

    Return ``True`` if every element is true.

.. py:method:: ndarray.any(axis=None)

    Return ``True`` if any element is true.

.. py:method:: ndarray.clip(a_min, a_max, out=None)

    Limit every element to the range ``a_min`` to ``a_max``.

    :param a_min: The smallest value to allow.
    :param a_max: The largest value to allow.
    :param out: An array to write the result into, defaults to ``None``
        for a new one.

    .. code-block:: python

        >>> x.clip(2, 5)
        array([[2. , 2. , 3. ],
               [4. , 5. , 5. ]])

.. _xsnumpy-ndarray-ndindex:

-------------------------------------------------------------------------------
Walk every index.
-------------------------------------------------------------------------------

.. py:class:: ndindex(*shape)

    Yield every index of an array of ``shape``, in row-major order, as
    :py:class:`numpy.ndindex` does.

    :param shape: The size of each dimension.

    .. code-block:: python

        >>> list(np.ndindex(2, 2))
        [(0, 0), (0, 1), (1, 0), (1, 1)]

.. _xsnumpy-ndarray-low-level:

-------------------------------------------------------------------------------
Low-level methods.
-------------------------------------------------------------------------------

.. py:method:: ndarray.format_repr(s, axis, offset, pad=0, whitespace=0, \
    only=False)

    Build the text that ``repr()`` shows, one dimension at a time.
