.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/tensor, /docs/slowtorch/utils
:km-page-title: SlowTorch types and devices
:km-page-description: The element types SlowTorch knows, the device a tensor
    lives on, the Size of a tensor and the constants SlowTorch exports.
:km-page-type: article
:km-header-subheader: dtype, device, Size and a few constants
:km-feedback-title: Is a type missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-types:

===============================================================================
:fa-icon:duotone:`tags` Types and devices
===============================================================================

.. rst-class:: km-text-lead

    What's in a tensor, where it lives and how big it is.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch


Every tensor has a :py:class:`~slowtorch.dtype` for its elements, a
:py:class:`~slowtorch.device` it lives on and a :py:class:`~slowtorch.Size`
for its shape. They're small classes, and you'll mostly meet them as the
values on a tensor:

.. code-block:: python

    >>> import slowtorch
    >>> x = slowtorch.tensor([[1, 2]])
    >>> x.dtype, x.device, x.shape
    (slowtorch.int64, device(type='cpu', index=0), slowtorch.Size([1, 2]))

.. py:currentmodule:: slowtorch

.. _slowtorch-types-element-types:

-------------------------------------------------------------------------------
Element types.
-------------------------------------------------------------------------------

A type says how each element is stored. Under each one is a ``ctypes`` type,
so ``float32`` really is four bytes of C ``float``:

.. list-table::
    :header-rows: 1
    :widths: 30 20 20 30

    * - Type
      - Other names
      - Bytes
      - Tensor name
    * - :py:data:`bool`
      -
      - 1
      - ``BoolTensor``
    * - :py:data:`int8`
      -
      - 1
      - ``CharTensor``
    * - :py:data:`uint8`
      -
      - 1
      - ``ByteTensor``
    * - :py:data:`int16`
      - ``short``
      - 2
      - ``ShortTensor``
    * - :py:data:`uint16`
      -
      - 2
      - ``UShortTensor``
    * - :py:data:`int32`
      -
      - 4
      - ``IntTensor``
    * - :py:data:`uint32`
      -
      - 4
      - ``UIntTensor``
    * - :py:data:`int64`
      - ``long``
      - 8
      - ``LongTensor``
    * - :py:data:`uint64`
      -
      - 8
      - ``ULongTensor``
    * - :py:data:`float32`
      -
      - 4
      - ``FloatTensor``
    * - :py:data:`float64`
      - ``double``
      - 8
      - ``DoubleTensor``

Whole numbers become ``int64`` and anything with a decimal point becomes
``float32``, as in PyTorch. There's no ``float16`` yet.

.. py:class:: dtype(name, short, data, value, typename)

    Describe one element type. The types above are its only instances, and
    you don't need to make more.

    :param name: The full name, such as ``"float32"``.
    :param short: A short code whose last character is the size in bytes,
        such as ``"f4"``.
    :param data: The ``ctypes`` type underneath.
    :param value: The value a new element starts with.
    :param typename: The name a tensor of this type has, such as
        ``"FloatTensor"``.

    .. py:attribute:: name
        :type: str

        The full name.

    .. py:attribute:: itemsize
        :type: int

        The size of one element in bytes.

    .. py:attribute:: data

        The ``ctypes`` type underneath.

    .. py:attribute:: value

        The value a new element starts with, ``0``, ``0.0`` or ``False``.

    .. py:attribute:: typename
        :type: str

        The name a tensor of this type has.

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

.. py:data:: short
             long
             double

    Other names for ``int16``, ``int64`` and ``float64``. ``slowtorch.long is
    slowtorch.int64`` is ``True``.

.. _slowtorch-types-devices:

-------------------------------------------------------------------------------
Devices.
-------------------------------------------------------------------------------

.. py:class:: device(type="cpu", index=0)

    Say where a tensor lives. SlowTorch only runs on the CPU, so this is
    here to keep code that names a device working.

    :param type: The kind of device. It must be ``"cpu"``.
    :param index: Which one, defaults to 0.
    :raises RuntimeError: If ``type`` isn't ``"cpu"``.

    .. code-block:: python

        >>> slowtorch.device()
        device(type='cpu', index=0)
        >>> str(slowtorch.device())
        'cpu:0'
        >>> slowtorch.device("cuda")
        Traceback (most recent call last):
          ...
        RuntimeError: SlowTorch not compiled for other backends

    .. py:attribute:: type
        :type: str

        The kind of device.

    .. py:attribute:: index
        :type: int

        Which one.

.. _slowtorch-types-shapes:

-------------------------------------------------------------------------------
Shapes.
-------------------------------------------------------------------------------

.. py:class:: Size(iterable)

    The shape of a tensor. It's a ``tuple``, so it compares, indexes and
    unpacks like one. ``slowtorch.size`` is the same class.

    :param iterable: The size of each dimension.

    .. code-block:: python

        >>> s = slowtorch.Size((2, 3, 4))
        >>> s
        slowtorch.Size([2, 3, 4])
        >>> s[1], s.numel()
        (3, 24)

    .. py:method:: numel()

        Return how many elements a tensor of this shape has.

.. py:function:: broadcast_shapes(input, other)

    Work out the shape two shapes broadcast to, by PyTorch's rules.

    :param input: The first shape.
    :param other: The second shape.
    :returns: The shape both broadcast to, as a tuple.
    :raises ValueError: If the shapes can't broadcast together.

    .. code-block:: python

        >>> slowtorch.broadcast_shapes((2, 1), (1, 3))
        (2, 3)
        >>> slowtorch.broadcast_shapes((2, 3), (4, 3))
        Traceback (most recent call last):
          ...
        ValueError: Operands couldn't broadcast together with shapes (2, 3)
        and (4, 3)

.. py:function:: unravel_index(indices, shape)

    Turn a position in a flat list of elements into an index for each
    dimension of ``shape``.

    :param indices: The flat position.
    :param shape: The shape to index into.
    :returns: A tuple with one index for each dimension.

    .. code-block:: python

        >>> slowtorch.unravel_index(5, (2, 3))
        (1, 2)

.. py:function:: numel(shape)

    Return how many elements a tensor of ``shape`` has.

    :param shape: The size of each dimension, or one integer.

.. py:function:: infer_size_shapes(data)

    Work out the shape of nested lists, the way :py:func:`tensor` does.

    :param data: A number or nested lists.
    :returns: A :py:class:`Size`.

    .. code-block:: python

        >>> slowtorch.infer_size_shapes([[1, 2, 3], [4, 5, 6]])
        slowtorch.Size([2, 3])

.. py:function:: check_same_shape(args)

    Return ``True`` if nested lists are nested to the same depth
    everywhere, so they can make a tensor.

    :param args: Nested lists.

.. py:function:: make_contiguous_strides(shape, itemsize)

    Work out the row-major strides for ``shape``, in bytes.

    :param shape: The size of each dimension.
    :param itemsize: The size of one element in bytes.

    .. code-block:: python

        >>> slowtorch.make_contiguous_strides((2, 3), 4)
        slowtorch.Size([12, 4])

    .. note::

        These are in bytes. :py:meth:`Tensor.stride` gives the same strides
        in elements, ``(3, 1)``.

.. py:function:: get_step(view)

    Return how many elements a view steps over along its last dimension, or
    0 if it can't be walked with one step.

    :param view: A tensor or a view of one.

.. _slowtorch-types-constants:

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

    The version of SlowTorch, as a date: ``"30.6.2025"`` for the one these
    pages describe.

.. note::

    ``slowtorch.types`` holds the type hints SlowTorch uses for itself. It
    can't be imported on its own yet, because it names ``dtype`` before it
    imports it.
