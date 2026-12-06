.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/tensor, /docs/slowtorch/random
:km-page-title: Creating SlowTorch tensors
:km-page-description: Every way to make a SlowTorch tensor: from data, filled
    with a value, as a range or by joining others.
:km-page-type: article
:km-header-subheader: From data, from a value, from a range
:km-feedback-title: Is a creation function missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-creation:

===============================================================================
:fa-icon:duotone:`wand-magic-sparkles` Creating tensors
===============================================================================

.. rst-class:: km-text-lead

    From data, from a value, from a range.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

Every function on this page returns a new :doc:`Tensor <tensor>`. The ones that
take a shape take it the way PyTorch does, as separate numbers or as one
tuple, so ``zeros(2, 3)`` and ``zeros((2, 3))`` are the same. Most of them
also take three keywords:

.. list-table::
    :header-rows: 1
    :widths: 24 76

    * - Keyword
      - What it does
    * - ``dtype``
      - The type of each element. See :doc:`types`. Most functions default
        to :py:data:`slowtorch.float32`.
    * - ``device``
      - Where the tensor lives. Only the CPU exists, so you can leave it out.
    * - ``requires_grad``
      - Whether operations on it are recorded for
        :py:meth:`~slowtorch.Tensor.backward`, defaults to ``False``.

.. py:currentmodule:: slowtorch

.. _slowtorch-creation-from-data:

-------------------------------------------------------------------------------
From data.
-------------------------------------------------------------------------------

.. py:function:: tensor(data, *, dtype=None, device=None, requires_grad=False)

    Make a tensor from a number or from nested lists or tuples.

    :param data: A number, or lists nested to the same depth everywhere.
    :param dtype: The type of each element, defaults to ``int64`` for whole
        numbers and ``float32`` for anything with a decimal point.
    :param device: Where the tensor lives, defaults to the CPU.
    :param requires_grad: Whether to record operations on it, defaults to
        ``False``.
    :returns: A new tensor with a copy of ``data``.
    :raises ValueError: If the lists aren't nested evenly.

    .. code-block:: python

        >>> slowtorch.tensor([[1, 2], [3, 4]])
        tensor([[1, 2],
                [3, 4]])
        >>> slowtorch.tensor(3.0)
        tensor(3.)
        >>> slowtorch.tensor([1., 2.], requires_grad=True)
        tensor([1., 2.], requires_grad=True)
        >>> slowtorch.tensor([[1, 2], [3]])
        Traceback (most recent call last):
          ...
        ValueError: Input data is not uniformly nested

    .. note::

        A list of ``True`` and ``False`` doesn't work yet. It raises an
        ``AttributeError``.

.. _slowtorch-creation-filled-with-a-value:

-------------------------------------------------------------------------------
Filled with a value.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> slowtorch.zeros(2, 3)
    tensor([[0., 0., 0.],
            [0., 0., 0.]])
    >>> slowtorch.ones(1, 3)
    tensor([[1., 1., 1.]])
    >>> slowtorch.full(2, 2, fill_value=0.5)
    tensor([[0.5, 0.5],
            [0.5, 0.5]])

.. py:function:: empty(*size, dtype=None, device=None, requires_grad=False)

    Make a tensor of the given shape without setting its values.

    :param size: The size of each dimension.
    :returns: A new tensor. SlowTorch's memory always starts at zero, so
        it's full of zeros.

.. py:function:: zeros(*size, dtype=None, device=None, requires_grad=False)

    Make a tensor of the given shape filled with zeros.

    :param size: The size of each dimension.

    .. code-block:: python

        >>> slowtorch.zeros(2, 2, dtype=slowtorch.int64)
        tensor([[0, 0],
                [0, 0]])

.. py:function:: zeros_like(input, dtype=None, device=None, \
    requires_grad=False)

    Make a tensor of zeros with the shape and type of ``input``.

    :param input: The tensor to copy the shape and type from.

.. py:function:: ones(*size, dtype=None, device=None, requires_grad=False)

    Make a tensor of the given shape filled with ones.

    :param size: The size of each dimension.

.. py:function:: ones_like(input, dtype=None, device=None, requires_grad=False)

    Make a tensor of ones with the shape and type of ``input``.

    :param input: The tensor to copy the shape and type from.

.. py:function:: full(*size, fill_value, dtype=None, device=None, \
    requires_grad=False)

    Make a tensor of the given shape filled with ``fill_value``.

    :param size: The size of each dimension.
    :param fill_value: The value for every element. It's keyword-only.

    .. code-block:: python

        >>> slowtorch.full(2, 2, fill_value=7)
        tensor([[7., 7.],
                [7., 7.]])

    .. note::

        The type defaults to ``float32`` even when ``fill_value`` is a whole
        number. PyTorch picks ``int64`` there.

.. py:function:: full_like(input, fill_value, dtype=None, device=None, \
    requires_grad=False)

    Make a tensor filled with ``fill_value`` with the shape and type of
    ``input``.

    :param input: The tensor to copy the shape and type from.
    :param fill_value: The value for every element.

    .. note::

        This raises a ``TypeError`` for now, because it passes
        ``fill_value`` on to :py:func:`full` by position. Use
        ``full(*input.shape, fill_value=value)`` until it's fixed.

.. _slowtorch-creation-from-another-tensor:

-------------------------------------------------------------------------------
From another tensor.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> m = slowtorch.tensor([[1., 2., 3.], [4., 5., 6.], [7., 8., 9.]])
    >>> slowtorch.tril(m)
    tensor([[1., 0., 0.],
            [4., 5., 0.],
            [7., 8., 9.]])
    >>> slowtorch.triu(m, diagonal=1)
    tensor([[0., 2., 3.],
            [0., 0., 6.],
            [0., 0., 0.]])

.. py:function:: tril(input, diagonal=0)

    Keep the main diagonal of a matrix and everything below it, and set the
    rest to zero.

    :param input: A 2-D tensor.
    :param diagonal: Which diagonal to keep down to. 0 is the main one, a
        positive number moves it up and a negative one moves it down.

.. py:function:: triu(input, diagonal=0)

    Keep the main diagonal of a matrix and everything above it, and set the
    rest to zero.

    :param input: A 2-D tensor.
    :param diagonal: Which diagonal to keep up from. 0 is the main one, a
        positive number moves it up and a negative one moves it down.

.. py:function:: cat(tensors, dim=0)

    Join tensors end to end along a dimension.

    :param tensors: The tensors to join. Their shapes must match everywhere
        except along ``dim``.
    :param dim: The dimension to join along, defaults to 0.

    .. code-block:: python

        >>> a = slowtorch.tensor([[1, 2]])
        >>> b = slowtorch.tensor([[3, 4]])
        >>> slowtorch.cat([a, b])
        tensor([[1, 2],
                [3, 4]])
        >>> slowtorch.cat([a, b], dim=1)
        tensor([[1, 2, 3, 4]])

.. _slowtorch-creation-as-a-range:

-------------------------------------------------------------------------------
As a range.
-------------------------------------------------------------------------------

.. py:function:: arange(start=0, end=inf, step=1, dtype=None, device=None, \
    requires_grad=False)

    Make a 1-D tensor of the values from ``start`` up to, but not including,
    ``end``, ``step`` apart. With one argument it's the end, as in Python's
    ``range``.

    :param start: The first value, defaults to 0.
    :param end: The value to stop before.
    :param step: The gap between values, defaults to 1.

    .. code-block:: python

        >>> slowtorch.arange(5)
        tensor([0, 1, 2, 3, 4])
        >>> slowtorch.arange(1, 4)
        tensor([1, 2, 3])
        >>> slowtorch.arange(0, 1, 0.25)
        tensor([  0., 0.25,  0.5, 0.75])

.. py:function:: linspace(start, end, steps, dtype=None, device=None, \
    requires_grad=False)

    Make a 1-D tensor of ``steps`` values spaced evenly from ``start`` to
    ``end``, both included.

    :param start: The first value.
    :param end: The last value.
    :param steps: How many values to make.

    .. code-block:: python

        >>> slowtorch.linspace(0, 1, steps=5)
        tensor([  0., 0.25,  0.5, 0.75,   1.])

    .. note::

        With ``steps=1`` you get a tensor with no dimensions,
        ``tensor(-1.)``, where PyTorch gives you ``tensor([-1.])``.
