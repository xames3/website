.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/nn, /docs/slowtorch/tensor
:km-page-title: slowtorch.nn.functional
:km-page-description: The functions behind every SlowTorch operator, layer
    and loss: maths, reductions, activations and losses, each with its
    gradient.
:km-page-type: article
:km-header-subheader: Maths, reductions, activations and losses
:km-feedback-title: Is a function missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-nn-functional:

===============================================================================
:fa-icon:duotone:`function` slowtorch.nn.functional
===============================================================================

.. rst-class:: km-text-lead

    Maths, reductions, activations and losses.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

This is where the maths lives. Every operator on a :doc:`Tensor <tensor>`,
every layer in :doc:`nn` and every loss calls one of these functions, and each
function does two things: it works out the answer, and it gives the answer a
``grad_fn`` that knows how to send a gradient back.

Each function is in three places at once. It's in ``slowtorch.nn.functional``,
it's on ``slowtorch`` itself, and it's a method on every tensor:

.. code-block:: python

    >>> import slowtorch
    >>> import slowtorch.nn.functional as F
    >>> x = slowtorch.tensor([[1., -2., 3.], [-4., 5., -6.]])
    >>> F.relu(x)
    tensor([[1., 0., 3.],
            [0., 5., 0.]])
    >>> slowtorch.relu is F.relu
    True
    >>> x.relu()
    tensor([[1., 0., 3.],
            [0., 5., 0.]])

This page follows PyTorch: the maths, the reductions and the shape functions
are listed as ``slowtorch.add`` and so on, like ``torch.add``, and the
activations, layers and losses as ``slowtorch.nn.functional.relu``, like
``torch.nn.functional.relu``. Use whichever name you like.

.. note::

    Element-wise functions work with a number or with a tensor of the same
    shape. Broadcasting isn't right yet: a smaller tensor only gives its first
    element. See :ref:`slowtorch-tensor-do-maths-with-it`.

.. py:currentmodule:: slowtorch

.. _slowtorch-nn-functional-maths:

-------------------------------------------------------------------------------
Maths.
-------------------------------------------------------------------------------

.. py:function:: add(input, other)

    Add ``other`` to each element.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.
    :raises TypeError: If ``other`` is neither.

    .. code-block:: python

        >>> slowtorch.add(x, 1)
        tensor([[ 2., -1.,  4.],
                [-3.,  6., -5.]])

.. py:function:: sub(input, other)

    Subtract ``other`` from each element.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.
    :raises TypeError: If ``other`` is neither.

.. py:function:: mul(input, other)

    Multiply each element by ``other``.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.
    :raises TypeError: If ``other`` is neither.

.. py:function:: div(input, other, rounding_mode=None)

    Divide each element by ``other``.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.
    :param rounding_mode: ``None`` to keep the fraction, or ``"floor"`` to
        round down.
    :raises TypeError: If ``other`` is neither.

    .. code-block:: python

        >>> slowtorch.div(slowtorch.tensor([7., 8., 9.]), 2)
        tensor([3.5,  4., 4.5])
        >>> slowtorch.div(slowtorch.tensor([7., 8., 9.]), 2,
        ...               rounding_mode="floor")
        tensor([3., 4., 4.])

    .. note::

        ``rounding_mode="trunc"`` is accepted but doesn't round anything
        yet.

.. py:function:: matmul(input, other)

    Multiply two matrices.

    :param input: A 2-D tensor.
    :param other: A 2-D tensor whose first dimension matches the last of
        ``input``.
    :raises TypeError: If ``other`` isn't a tensor.
    :raises ValueError: If the shapes don't fit together.

    .. code-block:: python

        >>> a = slowtorch.tensor([[1., 2.], [3., 4.]])
        >>> slowtorch.matmul(a, slowtorch.tensor([[5.], [6.]]))
        tensor([[17.],
                [39.]])

.. py:function:: pow(input, other)

    Raise each element to the power ``other``.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.

.. py:function:: remainder(input, other)

    Return what's left of each element after dividing by ``other``, the same
    as ``%``.

    :param input: A tensor.
    :param other: A number or a tensor of the same shape.

    .. code-block:: python

        >>> slowtorch.remainder(slowtorch.tensor([5, 7, 9]), 4)
        tensor([1, 3, 1])

.. py:function:: neg(input)

    Flip the sign of each element. ``slowtorch.nn.functional.negative`` is
    another name for it.

.. py:function:: abs(input)

    Return the absolute value of each element.

.. py:function:: exp(input)

    Return ``e`` to the power of each element.

    .. code-block:: python

        >>> slowtorch.exp(slowtorch.tensor([0., 1.]))
        tensor([    1., 2.7183])

.. py:function:: log(input)

    Return the natural logarithm of each element.

.. py:function:: sqrt(input)

    Return the square root of each element.

.. _slowtorch-nn-functional-reductions:

-------------------------------------------------------------------------------
Reductions.
-------------------------------------------------------------------------------

A reduction squashes a tensor down to fewer numbers. With no ``dim`` it works
on every element and gives one number. With a ``dim`` it works along that
dimension and drops it, unless ``keepdim`` keeps it with size 1:

.. code-block:: python

    >>> slowtorch.sum(x)
    tensor(-3.)
    >>> slowtorch.sum(x, dim=0)
    tensor([-3.,  3., -3.])
    >>> slowtorch.sum(x, dim=1, keepdim=True)
    tensor([[ 2.],
            [-5.]])

Each one takes the same two keywords, and raises an ``IndexError`` if ``dim``
is out of range:

.. list-table::
    :header-rows: 1
    :widths: 24 76

    * - Keyword
      - What it does
    * - ``dim``
      - The dimension to reduce, defaults to ``None`` for all of them.
    * - ``keepdim``
      - Whether to keep the reduced dimension with size 1, defaults to
        ``False``.

.. py:function:: sum(input, dim=None, keepdim=False)

    Add the elements up.

.. py:function:: mean(input, dim=None, keepdim=False)

    Return the mean of the elements.

    .. code-block:: python

        >>> slowtorch.mean(x, dim=1)
        tensor([ 0.6667, -1.6667])

.. py:function:: max(input, dim=None, keepdim=False)

    Return the largest element.

    .. note::

        With a ``dim`` you only get the largest values. PyTorch gives you
        their positions as well.

.. py:function:: min(input, dim=None, keepdim=False)

    Return the smallest element.

    .. note::

        With a ``dim`` you only get the smallest values, as with
        :py:func:`max`.

.. py:function:: std(input, dim=None, correction=1, keepdim=False)

    Return the standard deviation of the elements.

    :param correction: What to take off the number of elements before
        dividing, defaults to 1.

    .. code-block:: python

        >>> slowtorch.std(slowtorch.tensor([1., 2., 3., 4.]))
        tensor(1.291)

    .. note::

        ``correction`` is ignored for now, so you always get the sample
        standard deviation.

.. _slowtorch-nn-functional-shape:

-------------------------------------------------------------------------------
Shape and copies.
-------------------------------------------------------------------------------

.. py:function:: clone(input)

    Return a copy of the tensor that shares nothing with it.

.. py:function:: ravel(input)

    Return a copy flattened into one dimension.
    ``slowtorch.nn.functional.flatten`` is another name for it.

    .. code-block:: python

        >>> slowtorch.ravel(x)
        tensor([ 1., -2.,  3., -4.,  5., -6.])

.. py:function:: transpose(input, dim0, dim1)

    Return a view with two dimensions swapped.
    ``slowtorch.nn.functional.swapaxes`` and ``swapdims`` are other names
    for it.

    :param dim0: The first dimension.
    :param dim1: The second dimension.
    :raises ValueError: If either dimension is out of range.

    .. code-block:: python

        >>> slowtorch.transpose(x, 0, 1)
        tensor([[ 1., -4.],
                [-2.,  5.],
                [ 3., -6.]])

.. py:function:: one_hot(tensor, num_classes=-1)

    Turn each class index into a row with a 1 in that position and 0
    everywhere else.

    :param tensor: A tensor of class indices.
    :param num_classes: How many classes, defaults to -1, which means one
        more than the largest index.

    .. code-block:: python

        >>> slowtorch.one_hot(slowtorch.tensor([0, 2, 1]))
        tensor([[1, 0, 0],
                [0, 0, 1],
                [0, 1, 0]])

.. py:currentmodule:: slowtorch.nn.functional

.. _slowtorch-nn-functional-activations:

-------------------------------------------------------------------------------
Activations.
-------------------------------------------------------------------------------

.. py:function:: relu(input)

    Set every negative element to zero, ``max(x, 0)``. The gradient only
    flows through the elements that were positive.

.. py:function:: elu(input, alpha=1.0)

    Keep positive elements, and turn each negative one into
    ``alpha * (exp(x) - 1)``.

    :param alpha: How far negative elements can go, defaults to 1.0.

    .. code-block:: python

        >>> F.elu(x)
        tensor([[     1., -0.8647,      3.],
                [-0.9817,      5., -0.9975]])

.. py:function:: tanh(input)

    Squash every element into -1 to 1 with the hyperbolic tangent.

.. py:function:: sigmoid(input)

    Squash every element into 0 to 1 with ``1 / (1 + exp(-x))``.

    .. code-block:: python

        >>> F.sigmoid(slowtorch.tensor([0., 2.]))
        tensor([   0.5, 0.8808])

.. py:function:: softmax(input, dim=None, dtype=None)

    Turn the elements along ``dim`` into probabilities that add up to 1,
    ``exp(x) / exp(x).sum()``.

    :param dim: The dimension to work along, defaults to ``None``.
    :param dtype: The type of the result, defaults to the type of
        ``input``.

    .. code-block:: python

        >>> F.softmax(slowtorch.tensor([[1., 2., 3.]]), dim=1)
        tensor([[  0.09, 0.2447, 0.6652]])

.. py:function:: log_softmax(input, dim=None, dtype=None)

    The logarithm of :py:func:`softmax`, in one step.

    :param dim: The dimension to work along, defaults to ``None``.
    :param dtype: The type of the result, defaults to the type of
        ``input``.

.. _slowtorch-nn-functional-layers:

-------------------------------------------------------------------------------
Layers.
-------------------------------------------------------------------------------

.. py:function:: linear(input, weight, bias=None)

    Return ``input @ weight.T + bias``, what :py:class:`slowtorch.nn.Linear`
    does.

    :param input: The input rows.
    :param weight: The weights, one row for each output.
    :param bias: What to add to each output, defaults to ``None``.
    :raises ValueError: If ``bias`` doesn't fit the output.

    .. code-block:: python

        >>> w = slowtorch.tensor([[1., 0., 1.], [0., 1., 0.]])
        >>> F.linear(slowtorch.tensor([[1., 2., 3.]]), w)
        tensor([[4., 2.]])

.. py:function:: embedding(input, weight)

    Look up the row of ``weight`` for each index in ``input``, what
    :py:class:`slowtorch.nn.Embedding` does.

    :param input: A tensor of indices.
    :param weight: The table, one row for each index.

    .. code-block:: python

        >>> table = slowtorch.tensor([[0., 0.], [1., 1.], [2., 2.]])
        >>> F.embedding(slowtorch.tensor([2, 0]), table)
        tensor([[2., 2.],
                [0., 0.]])

.. _slowtorch-nn-functional-losses:

-------------------------------------------------------------------------------
Losses.
-------------------------------------------------------------------------------

Each loss takes the prediction, the target and a ``reduction``: ``"mean"``
(the default), ``"sum"`` or ``"none"``, as :ref:`the loss modules
<slowtorch-nn-losses>` explain.

.. code-block:: python

    >>> p = slowtorch.tensor([1., 2., 3.])
    >>> q = slowtorch.tensor([1., 4., 2.])
    >>> F.mse_loss(p, q)
    tensor(1.6667)
    >>> F.mse_loss(p, q, reduction="none")
    tensor([0., 4., 1.])

.. note::

    Any other ``reduction`` raises an ``UnboundLocalError`` for now, not a
    message that says what's wrong.

.. py:function:: mse_loss(input, target, reduction="mean")

    The mean of the squared differences between ``input`` and ``target``.

.. py:function:: l1_loss(input, target, reduction="mean")

    The mean of the absolute differences between ``input`` and ``target``.

.. py:function:: nll_loss(input, target, reduction="mean")

    The negative log likelihood: minus the log-probability of the right
    class, for each row.

    :param input: Log-probabilities of shape ``(N, C)``, such as the output
        of :py:func:`log_softmax`.
    :param target: The right class for each row, of shape ``(N,)``.

.. py:function:: cross_entropy(input, target, reduction="mean")

    The cross entropy between raw scores and the right classes. It's
    :py:func:`log_softmax` and then :py:func:`nll_loss`.

    :param input: Raw scores of shape ``(N, C)``.
    :param target: The right class for each row, of shape ``(N,)``.

    .. code-block:: python

        >>> logits = slowtorch.tensor([[2., 1., 0.1], [0.5, 2.5, 0.3]])
        >>> target = slowtorch.tensor([0, 1])
        >>> F.cross_entropy(logits, target)
        tensor(0.3185)
        >>> F.nll_loss(F.log_softmax(logits, dim=1), target)
        tensor(0.3185)
