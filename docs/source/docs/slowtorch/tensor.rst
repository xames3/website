.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/creation, /docs/slowtorch/nn-functional
:km-page-title: slowtorch.Tensor
:km-page-description: The SlowTorch tensor, its attributes and methods, the
    operators it supports and how backward works out gradients.
:km-page-type: article
:km-header-subheader: The one class everything else is built on
:km-feedback-title: Is something missing from Tensor?
:km-feedback-description: Tell me what you'd want a tensor to do.
:km-feedback-button: Tell me

.. _slowtorch-tensor:

===============================================================================
:fa-icon:duotone:`cube` slowtorch.Tensor
===============================================================================

.. rst-class:: km-text-lead

    The one class everything else is built on.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch


A :py:class:`~slowtorch.Tensor` is a block of numbers with a shape, a type and
a memory of how it was made. The numbers live in a flat buffer built from
``ctypes``, and the shape and strides say how to walk it, the same way
PyTorch does it. You'll rarely call the class yourself: make one with
:py:func:`slowtorch.tensor` or any of the functions on :doc:`creation`.

.. code-block:: python

    >>> import slowtorch
    >>> x = slowtorch.tensor([[1., 2., 3.], [4., 5., 6.]])
    >>> x
    tensor([[1., 2., 3.],
            [4., 5., 6.]])
    >>> x.shape
    slowtorch.Size([2, 3])

.. py:currentmodule:: slowtorch

.. py:class:: Tensor(shape, dtype=None, device=None, requires_grad=False, \
    storage=None, offset=0, strides=None)

    Represent a multi-dimensional tensor.

    The constructor makes a tensor of the given shape over a new, zeroed
    buffer, or over ``storage`` if you pass one. It's the low-level way in:
    :py:func:`slowtorch.tensor` is the one you want for data.

    :param shape: The size of each dimension, as a tuple or one integer.
    :param dtype: The type of each element, defaults to
        :py:data:`slowtorch.float32`.
    :param device: Where the tensor lives, defaults to the CPU.
    :param requires_grad: Whether operations on it are recorded for
        :py:meth:`~Tensor.backward`, defaults to ``False``.
    :param storage: A buffer, or another tensor, to use as memory, defaults to
        ``None``.
    :param offset: Where in the buffer the first element is, defaults to 0.
    :param strides: How many elements to step over to move one place in each
        dimension, defaults to row-major strides for the shape.
    :raises ValueError: If the strides or the offset don't fit the shape.

.. _slowtorch-tensor-ask-it-about-itself:

-------------------------------------------------------------------------------
Ask it about itself.
-------------------------------------------------------------------------------

Every tensor can tell you its shape, its type and how much memory it takes.
Most of these are properties, and a few are methods, just as they are in
PyTorch:

.. code-block:: python

    >>> x.size(1)
    3
    >>> x.dim(), x.numel()
    (2, 6)
    >>> x.dtype, x.itemsize, x.nbytes
    (slowtorch.float32, 4, 24)
    >>> x.stride()
    (3, 1)

.. py:property:: Tensor.shape
    :type: slowtorch.Size

    The size of each dimension. Setting it reshapes the tensor in place and
    resets its strides.

.. py:method:: Tensor.size(dim=None)

    Return the shape, or the size of one dimension.

    :param dim: The dimension to ask about, defaults to ``None`` for all of
        them.
    :returns: A :py:class:`slowtorch.Size`, or an integer for one dimension.

.. py:method:: Tensor.dim()

    Return the number of dimensions.

.. py:property:: Tensor.ndim
    :type: int

    The number of dimensions, the same as :py:meth:`dim`.

.. py:method:: Tensor.numel()

    Return the number of elements, the product of the shape.

.. py:method:: Tensor.nelement()

    Return the number of elements. Another name for :py:meth:`numel`.

.. py:property:: Tensor.dtype
    :type: slowtorch.dtype

    The type of each element. See :doc:`types`.

.. py:attribute:: Tensor.device
    :type: slowtorch.device

    The device the tensor lives on. SlowTorch only has the CPU.

.. py:property:: Tensor.itemsize
    :type: int

    The size of one element in bytes.

.. py:method:: Tensor.element_size()

    Return the size of one element in bytes, the same as :py:attr:`itemsize`.

.. py:property:: Tensor.nbytes
    :type: int

    The size of all the elements in bytes.

.. py:method:: Tensor.stride()

    Return how many elements to step over to move one place in each
    dimension.

.. py:property:: Tensor.buffer

    The ``ctypes`` buffer that holds the elements.

.. py:property:: Tensor.base

    The tensor whose memory this one shares, or ``None`` if it owns its
    memory.

.. py:attribute:: Tensor.data

    The tensor itself. Optimisers write through it, as they do in PyTorch.

.. py:property:: Tensor.is_cuda

    Always ``False``. There's no GPU in SlowTorch.

.. py:property:: Tensor.is_quantized

    Always ``False``.

.. py:property:: Tensor.is_meta

    Always ``False``.

.. _slowtorch-tensor-turn-it-into-python:

-------------------------------------------------------------------------------
Turn it into Python.
-------------------------------------------------------------------------------

A tensor with one element turns into a plain number with
:py:meth:`~Tensor.item`, ``float()``, ``int()`` or ``bool()``. Anything bigger
becomes a list:

.. code-block:: python

    >>> slowtorch.tensor([5.]).item()
    5.0
    >>> int(slowtorch.tensor(7))
    7
    >>> x.tolist()
    [[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]
    >>> list(x)
    [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]

.. py:method:: Tensor.item()

    Return the only element as a Python number.

    :raises RuntimeError: If the tensor has more than one element.

.. py:method:: Tensor.tolist()

    Return the elements as nested Python lists in the tensor's shape.

.. py:method:: Tensor.flat()

    Return every element in one flat list, in row-major order.

.. py:method:: Tensor.__iter__()

    Yield every element, one at a time, in row-major order.

    .. note::

        This walks every element, not the first dimension, so ``list(x)`` is
        flat. In PyTorch it gives you the rows.

.. py:method:: Tensor.__len__()

    Return the size of the first dimension.

.. py:method:: Tensor.__float__()
               Tensor.__int__()
               Tensor.__bool__()

    Convert a tensor with one element to a Python ``float``, ``int`` or
    ``bool``.

    :raises TypeError: If the tensor has more than one element.

.. _slowtorch-tensor-change-its-type:

-------------------------------------------------------------------------------
Change its type.
-------------------------------------------------------------------------------

Each of these returns a copy with a new type. The original stays as it was:

.. code-block:: python

    >>> x.to(slowtorch.int64)
    tensor([[1, 2, 3],
            [4, 5, 6]])
    >>> x.bool()
    tensor([[True, True, True],
            [True, True, True]])

.. py:method:: Tensor.to(dtype)

    Return a copy cast to ``dtype``.

    :param dtype: The type to cast to.

.. py:method:: Tensor.type(dtype)

    Return a copy cast to ``dtype``. Another name for :py:meth:`~Tensor.to`.

.. py:method:: Tensor.float()
               Tensor.float32()
               Tensor.float64()
               Tensor.double()
               Tensor.half()

    Return a copy with a floating-point type.

.. py:method:: Tensor.int()
               Tensor.int64()
               Tensor.int32()
               Tensor.int16()
               Tensor.int8()
               Tensor.long()
               Tensor.char()

    Return a copy with an integer type.

.. py:method:: Tensor.bool()

    Return a copy with the type :py:data:`slowtorch.bool`.

.. note::

    Only ``int32`` gives you the width it names. ``double``, ``half`` and the
    other floating-point casts all give ``float32``, and ``int8``, ``int16``
    and ``char`` give ``int64``. Use :py:meth:`~Tensor.to` with the type you
    want.

.. _slowtorch-tensor-do-maths-with-it:

-------------------------------------------------------------------------------
Do maths with it.
-------------------------------------------------------------------------------

The Python operators work element by element, with a number or a tensor of the
same shape on either side:

.. code-block:: python

    >>> x + 1
    tensor([[2., 3., 4.],
            [5., 6., 7.]])
    >>> x * slowtorch.tensor([[2., 2., 2.], [3., 3., 3.]])
    tensor([[ 2.,  4.,  6.],
            [12., 15., 18.]])
    >>> x @ x.T
    tensor([[14., 32.],
            [32., 77.]])
    >>> x < 3
    tensor([[ True,  True, False],
            [False, False, False]])

.. list-table::
    :header-rows: 1
    :widths: 30 70

    * - Operator
      - What it does
    * - ``x + y``, ``x - y``
      - :py:meth:`add` and :py:meth:`sub`, also with a number on the left.
    * - ``x * y``, ``x / y``
      - :py:meth:`mul` and :py:meth:`div`.
    * - ``x // y``
      - Division rounded down.
    * - ``x % y``
      - The remainder, as :py:func:`slowtorch.remainder`.
    * - ``x ** y``
      - :py:meth:`pow`.
    * - ``x @ y``
      - :py:meth:`matmul`.
    * - ``-x``, ``abs(x)``
      - :py:func:`slowtorch.neg` and :py:meth:`abs`.
    * - ``<``, ``>``, ``<=``, ``>=``
      - A tensor of ``True`` and ``False``, one for each element.

.. note::

    Broadcasting isn't right yet. A smaller tensor only gives its first
    element, so ``x + slowtorch.tensor([10., 20., 30.])`` adds 10 to every
    element. Give both sides the same shape, or use a number.

    Three operators don't do what PyTorch does yet either. ``1 / x`` raises an
    ``AttributeError``, ``2 ** x`` gives you ``x ** 2``, and ``x == y``
    compares the tensors as objects and gives one ``True`` or ``False``.

.. py:method:: Tensor.add(other, *, alpha=1)

    Add ``other``, times ``alpha``, to each element.

    :param other: A number or a tensor of the same shape.
    :param alpha: What to multiply ``other`` by first, defaults to 1.
    :returns: A new tensor.

    .. code-block:: python

        >>> x.add(1, alpha=2)
        tensor([[3., 4., 5.],
                [6., 7., 8.]])

.. py:method:: Tensor.sub(other, *, alpha=1)

    Subtract ``other``, times ``alpha``, from each element.

    :param other: A number or a tensor of the same shape.
    :param alpha: What to multiply ``other`` by first, defaults to 1.

.. py:method:: Tensor.mul(other, *, alpha=1)

    Multiply each element by ``other``.

    :param other: A number or a tensor of the same shape.

.. py:method:: Tensor.div(other, *, rounding_mode=None)

    Divide each element by ``other``.

    :param other: A number or a tensor of the same shape.
    :param rounding_mode: Must be ``None`` here.
    :raises RuntimeError: If ``rounding_mode`` isn't ``None``. Use
        :py:func:`slowtorch.div` to round.

.. py:method:: Tensor.true_divide(other, *, rounding_mode=None)
               Tensor.divide(other, *, rounding_mode=None)

    Other names for :py:meth:`div`.

.. py:method:: Tensor.pow(other)

    Raise each element to the power ``other``.

.. py:method:: Tensor.abs()

    Return the absolute value of each element.

.. py:method:: Tensor.matmul(other)

    Multiply two matrices, the same as ``x @ other``.

    :param other: A tensor whose first dimension matches this one's last.

.. py:method:: Tensor.lt(other)
               Tensor.less(other)
               Tensor.gt(other)
               Tensor.greater(other)
               Tensor.le(other)
               Tensor.less_equal(other)
               Tensor.ge(other)
               Tensor.greater_equal(other)

    Compare each element with ``other`` and return a tensor of ``True`` and
    ``False``. These are the ``<``, ``>``, ``<=`` and ``>=`` operators as
    methods.

.. _slowtorch-tensor-every-function-is-a-method:

-------------------------------------------------------------------------------
Every function is a method too.
-------------------------------------------------------------------------------

Ask a tensor for a method it doesn't have and it looks in
:doc:`nn-functional` for a function with that name, and calls it with the
tensor first. So :py:func:`slowtorch.sum`, :py:func:`slowtorch.exp`,
:py:func:`~slowtorch.nn.functional.relu` and every other function there are
also methods:

.. code-block:: python

    >>> x.sum(dim=0)
    tensor([5., 7., 9.])
    >>> x.mean(dim=1)
    tensor([2., 5.])
    >>> x.transpose(0, 1)
    tensor([[1., 4.],
            [2., 5.],
            [3., 6.]])

A name that isn't there either raises an ``AttributeError`` that names
``slowtorch.nn.functional``, because that's the last place it looked.

.. _slowtorch-tensor-reshape-it:

-------------------------------------------------------------------------------
Reshape it.
-------------------------------------------------------------------------------

.. code-block:: python

    >>> x.view(3, 2)
    tensor([[1., 2.],
            [3., 4.],
            [5., 6.]])
    >>> x.view(-1)
    tensor([1., 2., 3., 4., 5., 6.])
    >>> x.unsqueeze(0).shape
    slowtorch.Size([1, 2, 3])

.. py:method:: Tensor.view(*shape)

    Return a view of the same memory with a new shape.

    :param shape: The new size of each dimension. One of them can be ``-1``,
        and it's worked out from the rest.

.. py:method:: Tensor.reshape(*shape)

    Another name for :py:meth:`view`.

.. py:method:: Tensor.t()

    Swap dimensions 0 and 1.

.. py:property:: Tensor.T

    Swap dimensions 0 and 1, the same as :py:meth:`t`.

.. py:method:: Tensor.unsqueeze(dim)

    Return a view with a new dimension of size 1 at ``dim``.

    :param dim: Where to put the new dimension.

.. py:method:: Tensor.broadcast_to(size)

    Return a copy stretched to ``size`` by the broadcasting rules.

    :param size: The shape to stretch to.
    :raises ValueError: If the tensor can't be broadcast to ``size``.

    .. code-block:: python

        >>> slowtorch.tensor([[1., 2.]]).broadcast_to((3, 2))
        tensor([[1., 2.],
                [1., 2.],
                [1., 2.]])

.. py:method:: Tensor.as_strided(size, strides)

    Return a view of the same memory with any shape and strides you give.

    :param size: The new shape.
    :param strides: The new strides.

.. _slowtorch-tensor-index-it:

-------------------------------------------------------------------------------
Index it.
-------------------------------------------------------------------------------

Square brackets take integers, slices and tuples of them. One element comes
back as a Python number and anything bigger as a tensor that shares the same
memory:

.. code-block:: python

    >>> x[0]
    tensor([1., 2., 3.])
    >>> x[1, 2]
    6.0
    >>> x[:, 1]
    tensor([2., 5.])
    >>> y = slowtorch.zeros(2, 2)
    >>> y[1] = 3
    >>> y
    tensor([[0., 0.],
            [3., 3.]])

.. py:method:: Tensor.__getitem__(indices)

    Return one element or a view of part of the tensor.

    :param indices: An integer, a slice, a tuple of them or an integer
        tensor.
    :raises IndexError: If an index is out of range, or a tensor index isn't
        of an integer type.

.. py:method:: Tensor.__setitem__(indices, value)

    Write ``value`` into one element or a part of the tensor.

    :param indices: An integer, a slice or a tuple of them.
    :param value: A number, or a tensor or list that fits the part.

.. py:method:: Tensor.fill_(value)

    Write ``value`` into every element, in place, and return the tensor.

.. py:method:: Tensor.unique(sorted=True)

    Return the distinct elements in a 1-D tensor.

    :param sorted: Whether to sort them, defaults to ``True``.

    .. note::

        With ``sorted=False`` the duplicates stay in.

.. _slowtorch-tensor-work-out-gradients:

-------------------------------------------------------------------------------
Work out gradients.
-------------------------------------------------------------------------------

Make a tensor with ``requires_grad=True`` and every operation on it remembers
what it did. The result gets a ``grad_fn`` that knows how to send a gradient
back to its inputs. Call :py:meth:`~Tensor.backward` on the result and the
gradients land in each input's ``grad``:

.. code-block:: python

    >>> w = slowtorch.tensor([2., 3.], requires_grad=True)
    >>> x = slowtorch.tensor([1., 4.])
    >>> y = (w * x).sum()
    >>> y
    tensor(14., grad_fn=<SumBackward0>)
    >>> y.backward()
    >>> w.grad
    tensor([1., 4.])

.. accordion:: How backward walks the graph

    Every ``grad_fn`` is a small ``Node``. It holds the function that works out
    the gradient for one operation, such as ``MulBackward0``, and the tensors
    that went into it. :py:meth:`~Tensor.backward` starts from the tensor you
    call it on, follows those inputs down to the leaves and sorts every tensor
    it saw, so that each one comes after everything it was made from. Then it
    walks that list backwards and runs each node, so a gradient is complete
    before it's passed on. When it's done it clears the output's own ``grad``
    and, unless you ask it to keep the graph, its ``grad_fn`` too.

    ``Node`` isn't public, and you shouldn't need to make one. Its ``name()``
    gives the name you see in the tensor's printout.

.. py:attribute:: Tensor.requires_grad

    Whether operations on this tensor are recorded.

.. py:attribute:: Tensor.grad
    :type: Tensor | None

    The gradient from the last :py:meth:`~Tensor.backward`, or ``None``.

.. py:attribute:: Tensor.grad_fn

    The ``Node`` that made this tensor and sends its gradient back.

.. py:method:: Tensor.backward(gradient=None, inputs=None, retain_graph=False)

    Work out the gradient of this tensor with respect to every leaf that
    made it, and put each one in the leaf's :py:attr:`grad`.

    :param gradient: The gradient to start from, defaults to ``1.0``.
    :param inputs: Tensors to start the walk from in place of this one,
        defaults to ``None``.
    :param retain_graph: Whether to keep :py:attr:`grad_fn` so you can call
        it again, defaults to ``False``.
    :raises RuntimeError: If the tensor doesn't require gradients.

    .. note::

        A tensor in the graph gets a ``grad`` even if its ``requires_grad`` is
        ``False``. In the example above ``x.grad`` is ``tensor([2., 3.])``.

.. py:method:: Tensor.detach()

    Return a copy that isn't part of any graph and doesn't require
    gradients.

.. py:method:: Tensor.render(show_dtype=False)

    Print the graph behind this tensor as a tree, one line for each tensor
    and each ``grad_fn``. Each tensor gets a number, and a tensor used twice
    is marked ``[already seen]``.

    :param show_dtype: Whether to print each tensor's type too, defaults to
        ``False``.

.. _slowtorch-tensor-low-level:

-------------------------------------------------------------------------------
Low-level methods.
-------------------------------------------------------------------------------

The other methods use these to share memory between views. You'll only need
them if you're building a new operation.

.. py:method:: Tensor.set_(source, storage_offset, size, strides, index=0)

    Point the tensor at new memory, with a new offset, shape and strides.

.. py:method:: Tensor.compute_sizes_strides_storage_offset(key)

    Work out the shape, strides and offset of the view that ``key`` selects.

.. py:method:: Tensor.format_repr(formatted, dimension, storage_offset, \
    padding=0, whitespace=0, is_scalar=False, precision=4)

    Build the text that ``repr()`` shows, one dimension at a time.
