.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/xsnumpy/ndarray, /docs/xsnumpy/random
:km-page-title: Maths in xsNumPy
:km-page-description: Element-wise arithmetic and the dot and matrix products
    for xsNumPy arrays.
:km-page-type: article
:km-header-subheader: Arithmetic and products
:km-feedback-title: Is a maths function missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _xsnumpy-math:

===============================================================================
:fa-icon:duotone:`calculator` Maths
===============================================================================

.. rst-class:: km-text-lead

    Arithmetic and products.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


These are NumPy's arithmetic functions and its two products. Each one takes
two arrays, or an array and a number, or two numbers:

.. code-block:: python

    >>> import xsnumpy as np
    >>> a = np.array([[1, 2], [3, 4]])
    >>> b = np.array([[5, 6], [7, 8]])
    >>> np.add(a, b)
    array([[ 6,  8],
           [10, 12]])
    >>> np.dot(a, b)
    array([[19, 22],
           [43, 50]])

.. py:currentmodule:: xsnumpy

.. _xsnumpy-math-arithmetic:

-------------------------------------------------------------------------------
Arithmetic.
-------------------------------------------------------------------------------

Each of these works element by element and follows the same rules:

.. list-table::
    :header-rows: 1
    :widths: 30 70

    * - Inputs
      - What happens
    * - Two numbers
      - Plain Python arithmetic. ``np.add(1, 2)`` is ``3``.
    * - An array and a number
      - The number goes with every element.
    * - Two 1-D arrays
      - They must be the same length.
    * - Two 2-D arrays
      - The columns of ``x1`` must match the rows of ``x2``.
    * - Anything with more than 2 dimensions
      - A ``ValueError``.

.. note::

    The rule for two 2-D arrays is the rule for a matrix product, not for
    arithmetic, so two arrays of the same shape that isn't square, such as
    ``(2, 3)``, raise a ``ValueError``, and nothing broadcasts. The operators
    on :doc:`ndarray` don't have this limit: ``a + b`` works for any two
    shapes that broadcast.

.. py:function:: add(x1, x2)

    Add ``x2`` to ``x1``, element by element.

    :param x1: An array or a number.
    :param x2: An array or a number.
    :raises ValueError: If the shapes don't fit the rules above.

.. py:function:: subtract(x1, x2)

    Subtract ``x2`` from ``x1``, element by element.

    :param x1: An array or a number.
    :param x2: An array or a number.
    :raises ValueError: If the shapes don't fit the rules above.

    .. code-block:: python

        >>> np.subtract(np.array([5, 6]), 1)
        array([4, 5])

.. py:function:: multiply(x1, x2)

    Multiply ``x1`` by ``x2``, element by element.

    :param x1: An array or a number.
    :param x2: An array or a number.
    :raises ValueError: If the shapes don't fit the rules above.

.. py:function:: divide(x1, x2)

    Divide ``x1`` by ``x2``, element by element. Unlike ``/``, it gives
    floats for integer arrays.

    :param x1: An array or a number.
    :param x2: An array or a number.
    :raises ValueError: If the shapes don't fit the rules above.

    .. code-block:: python

        >>> np.divide(np.array([1, 3]), np.array([2, 2]))
        array([0.5, 1.5])

.. py:function:: power(x1, x2)

    Raise each element of ``x1`` to the power in ``x2``.

    :param x1: An array or a number.
    :param x2: An array or a number.
    :raises ValueError: If the shapes don't fit the rules above.

    .. code-block:: python

        >>> np.power(np.array([1, 2, 3]), 2)
        array([1, 4, 9])

.. _xsnumpy-math-products:

-------------------------------------------------------------------------------
Products.
-------------------------------------------------------------------------------

.. py:function:: dot(a, b)

    Return the dot product. For two 1-D arrays it's one number, the sum of
    the products of matching elements. For two 2-D arrays it's the matrix
    product.

    :param a: An array or a number.
    :param b: An array or a number.
    :raises ValueError: If the shapes don't line up.

    .. code-block:: python

        >>> np.dot(np.array([1, 2, 3]), np.array([4, 5, 6]))
        32

    .. note::

        A 2-D array with a 1-D array gives back the 2-D array unchanged for
        now. Make the vector a column, ``np.array([[1], [1]])``, to multiply
        a matrix by it.

.. py:function:: matmul(a, b)

    Return the matrix product, the same as ``a @ b``. For two 1-D arrays
    it's the dot product, one number.

    :param a: A 1-D or 2-D array.
    :param b: An array with the same number of dimensions.
    :raises ValueError: If the shapes don't line up, or if one array is 1-D
        and the other 2-D.

    .. code-block:: python

        >>> c = np.array([[1., 2., 3.], [4., 5., 6.]])
        >>> d = np.array([[1., 1.], [2., 2.], [3., 3.]])
        >>> np.matmul(c, d)
        array([[14. , 14. ],
               [32. , 32. ]])
